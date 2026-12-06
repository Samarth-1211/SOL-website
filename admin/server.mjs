/**
 * S.O.L admin portal — local only.
 *
 *   npm run admin      →  http://localhost:4300
 *
 * Edits src/data/store.json (sections, products, prices, colours) and saves
 * uploaded photos into public/images/products as optimised JPEGs. The site
 * reads both, so `npm run dev` shows changes immediately; "Publish" commits
 * and pushes them so the live site rebuilds.
 *
 * Safety: listens on 127.0.0.1 only, rejects requests whose Host isn't
 * localhost (DNS rebinding), and requires an `X-SOL-Admin` header on every
 * change (other websites can't send it without a CORS preflight, which this
 * server never approves). No packages beyond what the site already uses.
 */
import { createServer } from "node:http";
import { readFile, writeFile, rename, unlink, readdir, mkdir, stat } from "node:fs/promises";
import { execFile } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const PORT = Number(process.env.ADMIN_PORT) || 4300;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ADMIN = path.join(ROOT, "admin");
const PUBLIC = path.join(ROOT, "public");
const PRODUCTS_DIR = path.join(PUBLIC, "images", "products");
const STORE = path.join(ROOT, "src", "data", "store.json");
const MAX_UPLOAD = 40 * 1024 * 1024;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const send = (res, status, body, type = "application/json") => {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(type === "application/json" ? JSON.stringify(body) : body);
};

async function readBody(req, limit = MAX_UPLOAD) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new HttpError(413, "File too large (max 40 MB).");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

/** Resolve a URL path inside a base folder, refusing anything that escapes it. */
function inside(base, urlPath) {
  const target = path.resolve(base, "." + decodeURIComponent(urlPath));
  if (target !== base && !target.startsWith(base + path.sep)) throw new HttpError(403, "Forbidden path.");
  return target;
}

const readStore = async () => JSON.parse(await readFile(STORE, "utf8"));

function validateStore(store) {
  if (!store || !Array.isArray(store.categories) || !Array.isArray(store.products) || !Array.isArray(store.palette)) {
    throw new HttpError(400, "Store must have palette, categories and products.");
  }
  const sections = new Set();
  for (const c of store.categories) {
    if (!c.slug || !/^[a-z0-9-]+$/.test(c.slug)) throw new HttpError(400, `Bad section id "${c.slug}".`);
    if (sections.has(c.slug)) throw new HttpError(400, `Duplicate section "${c.slug}".`);
    if (!["clothing", "footwear", "accessories"].includes(c.department)) throw new HttpError(400, `Bad department for "${c.label}".`);
    if (!(c.price >= 0)) throw new HttpError(400, `Section "${c.label}" needs a price.`);
    sections.add(c.slug);
  }
  const slugs = new Set();
  for (const p of store.products) {
    if (!p.slug || !/^[a-z0-9-]+$/.test(p.slug)) throw new HttpError(400, `Bad product id "${p.slug}".`);
    if (slugs.has(p.slug)) throw new HttpError(400, `Two products share the id "${p.slug}".`);
    if (!p.name?.trim()) throw new HttpError(400, `Product "${p.slug}" needs a name.`);
    if (!sections.has(p.category)) throw new HttpError(400, `"${p.name}" is in a section that doesn't exist.`);
    if (p.price != null && !(p.price >= 0)) throw new HttpError(400, `"${p.name}" has an invalid price.`);
    if (p.discount != null && !(p.discount > 0 && p.discount < 100)) throw new HttpError(400, `"${p.name}" has an invalid sale percent.`);
    if (!Array.isArray(p.images) || p.images.some((i) => typeof i !== "string" || !i.startsWith("/images/"))) {
      throw new HttpError(400, `"${p.name}" has an invalid image list.`);
    }
    slugs.add(p.slug);
  }
}

/** Write via a temp file + rename, so a crash never leaves half a store.json. */
async function writeStore(store) {
  validateStore(store);
  const tmp = STORE + ".tmp";
  await writeFile(tmp, JSON.stringify(store, null, 2) + "\n");
  await rename(tmp, STORE);
}

function run(cmd, args) {
  return new Promise((resolve) => {
    execFile(cmd, args, { cwd: ROOT, windowsHide: true, maxBuffer: 4 * 1024 * 1024 }, (error, stdout, stderr) => {
      resolve({ ok: !error, out: `${stdout}${stderr}`.trim() });
    });
  });
}

const DATA_PATHS = ["src/data/store.json", "public/images"];

/* ------------------------------------------------------------------ */
/*  API                                                                */
/* ------------------------------------------------------------------ */
const routes = {
  "GET /api/store": async () => readStore(),

  "PUT /api/store": async (req) => {
    const store = JSON.parse((await readBody(req, 10 * 1024 * 1024)).toString("utf8"));
    await writeStore(store);
    return { ok: true };
  },

  /** Body = raw image bytes. Saves an optimised JPEG and returns its /images path. */
  "POST /api/images": async (req, url) => {
    const slug = (url.searchParams.get("slug") || "product").replace(/[^a-z0-9-]/g, "").slice(0, 80) || "product";
    const input = await readBody(req);
    if (!input.length) throw new HttpError(400, "Empty upload.");
    let image;
    try {
      image = sharp(input, { failOn: "error" }).rotate();
      await image.metadata();
    } catch {
      throw new HttpError(400, "That file isn't a readable image.");
    }
    await mkdir(PRODUCTS_DIR, { recursive: true });
    // Unique names, so browsers and Next's image cache never show a stale photo.
    const name = `${slug}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}.jpg`;
    const info = await image
      .resize({ width: 1600, height: 2000, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 86, progressive: true, mozjpeg: true })
      .toFile(path.join(PRODUCTS_DIR, name));
    return { path: `/images/products/${name}`, width: info.width, height: info.height, bytes: info.size };
  },

  /** Delete product photos. Only files inside public/images/products. */
  "POST /api/images/delete": async (req) => {
    const { paths = [] } = JSON.parse((await readBody(req, 1024 * 1024)).toString("utf8"));
    let deleted = 0;
    for (const p of paths) {
      if (typeof p !== "string" || !p.startsWith("/images/products/") || !/\.(jpe?g|png|webp|avif)$/i.test(p)) continue;
      const file = inside(PUBLIC, p);
      try {
        await unlink(file);
        deleted++;
      } catch {
        /* already gone */
      }
    }
    return { deleted };
  },

  /** Photos in public/images/products that no product uses any more. */
  "GET /api/images/unused": async () => {
    const store = await readStore();
    const used = new Set(store.products.flatMap((p) => p.images));
    let files = [];
    try {
      files = await readdir(PRODUCTS_DIR);
    } catch {
      /* folder missing */
    }
    const unused = [];
    let bytes = 0;
    for (const f of files) {
      if (!/\.(jpe?g|png|webp|avif)$/i.test(f)) continue; // skip .gitkeep etc.
      const p = `/images/products/${f}`;
      if (used.has(p)) continue;
      unused.push(p);
      bytes += (await stat(path.join(PRODUCTS_DIR, f))).size;
    }
    return { unused, bytes };
  },

  "GET /api/git": async () => {
    const inRepo = await run("git", ["rev-parse", "--is-inside-work-tree"]);
    if (!inRepo.ok) return { repo: false };
    const [branch, status, remote] = await Promise.all([
      run("git", ["rev-parse", "--abbrev-ref", "HEAD"]),
      run("git", ["status", "--porcelain", "--", ...DATA_PATHS]),
      run("git", ["remote"]),
    ]);
    return {
      repo: true,
      branch: branch.out,
      changes: status.out ? status.out.split("\n").length : 0,
      remote: remote.out.split("\n")[0] || null,
    };
  },

  /** Commit the catalogue + photos (nothing else) and push to the remote. */
  "POST /api/publish": async (req) => {
    const { message } = JSON.parse((await readBody(req, 64 * 1024)).toString("utf8") || "{}");
    const inRepo = await run("git", ["rev-parse", "--is-inside-work-tree"]);
    if (!inRepo.ok) throw new HttpError(400, "This folder isn't a git repository yet — see admin/README.md → Publishing.");
    const log = [];
    const add = await run("git", ["add", "--", ...DATA_PATHS]);
    log.push(add.out);
    if (!add.ok) throw new HttpError(500, log.join("\n"));
    const staged = await run("git", ["diff", "--cached", "--quiet", "--", ...DATA_PATHS]);
    if (staged.ok) return { ok: true, log: "Nothing new to publish." };
    const msg = (message || "").trim() || `Update catalogue (${new Date().toISOString().slice(0, 16).replace("T", " ")})`;
    const commit = await run("git", ["commit", "-m", msg, "--", ...DATA_PATHS]);
    log.push(commit.out);
    if (!commit.ok) throw new HttpError(500, log.join("\n"));
    const remote = await run("git", ["remote"]);
    if (!remote.out) return { ok: true, log: log.concat("Committed locally — no git remote set, so nothing was pushed.").join("\n") };
    const push = await run("git", ["push"]);
    log.push(push.out);
    if (!push.ok) throw new HttpError(500, log.join("\n") + "\n\nCommitted locally, but the push failed.");
    return { ok: true, log: log.join("\n") };
  },
};

/* ------------------------------------------------------------------ */
/*  Server                                                             */
/* ------------------------------------------------------------------ */
const server = createServer(async (req, res) => {
  try {
    const host = (req.headers.host || "").replace(/:\d+$/, "");
    if (!["localhost", "127.0.0.1", "[::1]"].includes(host)) throw new HttpError(403, "Local access only.");

    const url = new URL(req.url, `http://${req.headers.host}`);
    const key = `${req.method} ${url.pathname}`;

    if (routes[key]) {
      if (req.method !== "GET" && req.headers["x-sol-admin"] !== "1") throw new HttpError(403, "Missing admin header.");
      return send(res, 200, await routes[key](req, url));
    }
    if (req.method !== "GET") throw new HttpError(404, "Not found.");

    // Site images (previews) and the portal's own files.
    const file = url.pathname.startsWith("/images/")
      ? inside(PUBLIC, url.pathname)
      : inside(ADMIN, url.pathname === "/" ? "/index.html" : url.pathname);
    if (file.endsWith(".mjs") || file.endsWith(".md")) throw new HttpError(404, "Not found.");
    const body = await readFile(file).catch(() => {
      throw new HttpError(404, "Not found.");
    });
    send(res, 200, body, TYPES[path.extname(file).toLowerCase()] || "application/octet-stream");
  } catch (err) {
    const status = err instanceof HttpError ? err.status : err instanceof SyntaxError ? 400 : 500;
    if (status === 500) console.error(err);
    send(res, status, { error: err.message || "Something went wrong." });
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`\n  S.O.L admin  →  http://localhost:${PORT}\n  Editing ${path.relative(ROOT, STORE)} · photos → ${path.relative(ROOT, PRODUCTS_DIR)}\n`);
});
