/**
 * Hosted admin — reads and publishes the catalogue through the GitHub API.
 *
 * The live site is built from the repo, so "publishing" = one commit on the
 * production branch containing store.json + new photos (and removed photos).
 * Workers Builds sees the push and redeploys the site (~2–4 minutes).
 *
 * Config (Cloudflare secrets / vars):
 *   GITHUB_TOKEN   fine-grained token, this repo only, "Contents: Read and write"
 *   GITHUB_REPO    owner/name   (default Samarth-1211/SOL-website)
 *   GITHUB_BRANCH  branch       (default main — the one Cloudflare deploys)
 */
import { validateStore } from "../../../admin/validate.mjs";

const STORE_PATH = "src/data/store.json";
const PRODUCTS_DIR = "public/images/products";
const IMAGE_PATH = /^\/images\/products\/[a-z0-9-]+\.jpg$/;
const SHA = /^[0-9a-f]{40}$/;

export class AdminError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function repo() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new AdminError(500, "GITHUB_TOKEN isn't set in Cloudflare — publishing can't work yet.");
  return {
    token,
    name: process.env.GITHUB_REPO || "Samarth-1211/SOL-website",
    branch: process.env.GITHUB_BRANCH || "main",
  };
}

async function gh(path: string, init: RequestInit & { raw?: boolean } = {}) {
  const r = repo();
  const res = await fetch(`https://api.github.com/repos/${r.name}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${r.token}`,
      Accept: init.raw ? "application/vnd.github.raw+json" : "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "sol-admin",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    if (res.status === 401) throw new AdminError(502, "GitHub refused the token (expired or wrong). Make a new GITHUB_TOKEN.");
    if (res.status === 403 || res.status === 404)
      throw new AdminError(502, `GitHub says the token can't access ${r.name} (${res.status}). Check the token's repository and "Contents: Read and write" permission.`);
    const err = new AdminError(502, `GitHub error ${res.status}: ${detail.slice(0, 300)}`);
    (err as AdminError & { github?: number }).github = res.status;
    throw err;
  }
  return res;
}

const json = async <T>(p: Promise<Response>) => (await p).json() as Promise<T>;

type TreeEntry = { path: string; type: "blob" | "tree"; sha: string; size?: number; mode: string };

async function head() {
  const { branch } = repo();
  const ref = await json<{ object: { sha: string } }>(gh(`/git/ref/heads/${encodeURIComponent(branch)}`));
  const commit = await json<{ tree: { sha: string } }>(gh(`/git/commits/${ref.object.sha}`));
  return { commit: ref.object.sha, tree: commit.tree.sha };
}

/** Entries of a folder, walked one level at a time from the root tree (no huge recursive listing). */
async function folder(rootTree: string, dir: string): Promise<TreeEntry[]> {
  let sha = rootTree;
  for (const part of dir.split("/")) {
    const { tree } = await json<{ tree: TreeEntry[] }>(gh(`/git/trees/${sha}`));
    const next = tree.find((e) => e.path === part && e.type === "tree");
    if (!next) return [];
    sha = next.sha;
  }
  return (await json<{ tree: TreeEntry[] }>(gh(`/git/trees/${sha}`))).tree;
}

async function storeSha(rootTree: string) {
  const entry = (await folder(rootTree, "src/data")).find((e) => e.path === "store.json");
  if (!entry) throw new AdminError(500, `${STORE_PATH} is missing from the repository.`);
  return entry.sha;
}

/** The catalogue as it is on the production branch, plus its blob id (used to detect concurrent edits). */
export async function readLiveStore() {
  const { tree } = await head();
  const sha = await storeSha(tree);
  const text = await (await gh(`/git/blobs/${sha}`, { raw: true })).text();
  return { store: JSON.parse(text), sha };
}

/** Photos currently in public/images/products on the production branch. */
export async function listProductImages() {
  const { tree } = await head();
  return (await folder(tree, PRODUCTS_DIR))
    .filter((e) => e.type === "blob" && /\.(jpe?g|png|webp|avif)$/i.test(e.path))
    .map((e) => ({ path: `/images/products/${e.path}`, bytes: e.size ?? 0 }));
}

/** Stores an uploaded (already resized) JPEG in GitHub — not yet part of any commit. */
export async function uploadImage(bytes: Uint8Array, slugHint: string) {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) throw new AdminError(400, "Upload must be a JPEG.");
  if (bytes.length > 12 * 1024 * 1024) throw new AdminError(413, "Photo too large (max 12 MB after resizing).");
  const slug = slugHint.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 80) || "product";
  const name = `${slug}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}.jpg`;
  const blob = await json<{ sha: string }>(
    gh("/git/blobs", { method: "POST", body: JSON.stringify({ content: Buffer.from(bytes).toString("base64"), encoding: "base64" }) }),
  );
  return { path: `/images/products/${name}`, sha: blob.sha, bytes: bytes.length };
}

/** Raw bytes of an uploaded-but-unpublished photo, for previews in the admin. */
export async function readImage(sha: string) {
  if (!SHA.test(sha)) throw new AdminError(404, "Not found.");
  return (await gh(`/git/blobs/${sha}`, { raw: true })).arrayBuffer();
}

export type PublishInput = {
  store: unknown;
  base: string;
  added: Record<string, string>; // "/images/products/x.jpg" → blob sha
  deleted: string[];
  message?: string;
};

export async function publish(input: PublishInput) {
  try {
    validateStore(input.store);
  } catch (e) {
    throw new AdminError(400, (e as Error).message);
  }
  const store = input.store as { products: { images: string[] }[] };
  const used = new Set(store.products.flatMap((p) => p.images));

  const { commit, tree } = await head();
  if ((await storeSha(tree)) !== input.base) {
    throw new AdminError(
      409,
      "The live catalogue changed since this page loaded (another publish or a code update). Reload the admin — your unpublished edits are kept and you can choose what to do.",
    );
  }

  const existing = new Set((await folder(tree, PRODUCTS_DIR)).map((e) => `/images/products/${e.path}`));
  const entries: { path: string; mode: "100644"; type: "blob"; sha?: string | null; content?: string }[] = [];

  for (const [path, sha] of Object.entries(input.added ?? {})) {
    if (!IMAGE_PATH.test(path) || !SHA.test(sha)) throw new AdminError(400, `Bad photo entry ${path}.`);
    if (!used.has(path)) continue; // uploaded then removed before publishing
    entries.push({ path: `public${path}`, mode: "100644", type: "blob", sha });
  }
  let removed = 0;
  for (const path of input.deleted ?? []) {
    // Only product photos that exist, and never one the catalogue still uses.
    if (typeof path !== "string" || !path.startsWith("/images/products/") || !existing.has(path) || used.has(path)) continue;
    entries.push({ path: `public${path}`, mode: "100644", type: "blob", sha: null });
    removed++;
  }

  const content = JSON.stringify(input.store, null, 2) + "\n";
  const currentText = await (await gh(`/git/blobs/${input.base}`, { raw: true })).text();
  const storeChanged = currentText.replace(/\r\n/g, "\n") !== content;
  if (storeChanged) entries.push({ path: STORE_PATH, mode: "100644", type: "blob", content });

  if (!entries.length) return { ok: true, changed: false, sha: input.base, log: "Nothing new to publish." };

  const added = entries.length - removed - (storeChanged ? 1 : 0);
  const summary = [storeChanged && "catalogue", added && `${added} new photo(s)`, removed && `${removed} removed photo(s)`].filter(Boolean).join(", ");
  const message = (input.message || "").trim().slice(0, 200) || `Update ${summary}`;

  const newTree = await json<{ sha: string }>(gh("/git/trees", { method: "POST", body: JSON.stringify({ base_tree: tree, tree: entries }) }));
  const newCommit = await json<{ sha: string; html_url: string }>(
    gh("/git/commits", { method: "POST", body: JSON.stringify({ message: `Admin: ${message}`, tree: newTree.sha, parents: [commit] }) }),
  );
  try {
    await gh(`/git/refs/heads/${encodeURIComponent(repo().branch)}`, { method: "PATCH", body: JSON.stringify({ sha: newCommit.sha, force: false }) });
  } catch (e) {
    if ((e as { github?: number }).github === 422) throw new AdminError(409, "Someone pushed to the site at the same moment — publish again.");
    throw e;
  }

  const sha = storeChanged ? await storeSha(newTree.sha) : input.base;
  return {
    ok: true,
    changed: true,
    sha,
    commit: newCommit.sha,
    log: `Published ${summary}.\nCommit ${newCommit.sha.slice(0, 7)} — the live site rebuilds in about 2–4 minutes.`,
  };
}
