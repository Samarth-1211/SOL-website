/**
 * Hosted admin portal — https://<domain>/admin/<ADMIN_PATH>
 *
 * Serves the same portal as `npm run admin` (admin/*), behind a password, and
 * replaces the local file-writing server with GitHub: edits stay in the
 * browser until "Publish", which commits store.json + photos to the
 * production branch so Cloudflare rebuilds the live site.
 *
 *   GET  /admin/<key>                 portal (or the login page)
 *   GET  /admin/<key>/app.js|app.css|validate.mjs
 *   POST /admin/<key>/api/login       { password }
 *   POST /admin/<key>/api/logout
 *   GET  /admin/<key>/api/live        catalogue on the live branch + its version
 *   GET  /admin/<key>/api/images      photos in the repo
 *   POST /admin/<key>/api/image?slug= raw JPEG → { path, sha }
 *   GET  /admin/<key>/api/blob/<sha>  unpublished photo preview
 *   POST /admin/<key>/api/publish     { store, base, added, deleted, message }
 *
 * Any wrong key — or a missing ADMIN_PATH / ADMIN_PASSWORD — is a plain 404.
 * See src/lib/admin/auth.ts and github.ts.
 */
import type { NextRequest } from "next/server";
import { ADMIN_FILES } from "@/lib/admin/files.generated";
import { COOKIE, adminConfig, clearFailures, createSession, loginBlocked, recordFailure, safeEqual, validSession } from "@/lib/admin/auth";
import { AdminError, listProductImages, publish, readImage, readLiveStore, uploadImage, type PublishInput } from "@/lib/admin/github";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ key: string; path?: string[] }> };

const SECURITY = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
};

const reply = (body: BodyInit | null, status: number, type: string, extra: Record<string, string> = {}) =>
  new Response(body, { status, headers: { ...SECURITY, "Content-Type": type, ...extra } });
const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  reply(JSON.stringify(data), status, "application/json", extra);
const notFound = () => reply("This page could not be found.", 404, "text/plain; charset=utf-8");

/** Resolves the config and checks the secret part of the URL. */
async function gate(ctx: Ctx) {
  const cfg = adminConfig();
  const { key, path = [] } = await ctx.params;
  if (!cfg || !(await safeEqual(key, cfg.path))) return null;
  return { cfg, base: `/admin/${cfg.path}`, path: path.join("/") };
}

const TYPES: Record<string, string> = {
  "app.js": "text/javascript; charset=utf-8",
  "validate.mjs": "text/javascript; charset=utf-8",
  "app.css": "text/css; charset=utf-8",
};

function portalHtml(base: string) {
  const config = JSON.stringify({ api: `${base}/api` }).replace(/</g, "\\u003c");
  return ADMIN_FILES["index.html"]
    .replace('href="/app.css"', `href="${base}/app.css"`)
    .replace('<script type="module" src="/app.js"></script>', `<script>window.SOL_ADMIN = ${config};</script>\n    <script type="module" src="${base}/app.js"></script>`)
    .replace('href="http://localhost:3000"', 'href="/"');
}

function loginHtml(base: string) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>S.O.L Admin</title>
<style>
  *{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f3f0;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:#141414}
  form{width:min(360px,90vw);background:#fff;border:1px solid #e4e2dd;padding:32px}
  h1{margin:0 0 4px;font-size:20px;letter-spacing:.08em}h1 span{font-weight:400;color:#777}
  p{margin:0 0 20px;color:#777;font-size:13px}
  input{width:100%;padding:11px 12px;border:1px solid #cfccc5;font:inherit;font-size:16px;margin-bottom:12px}
  button{width:100%;padding:12px;border:0;background:#141414;color:#fff;font:inherit;letter-spacing:.06em;cursor:pointer}
  button:disabled{opacity:.6}.err{color:#b3261e;font-size:13px;min-height:20px;margin:10px 0 0}
</style></head>
<body><form id="f"><h1>S.O.L <span>Admin</span></h1><p>Enter the admin password.</p>
<input id="pw" type="password" autocomplete="current-password" required autofocus aria-label="Password">
<button id="go">Log in</button><div class="err" id="err" role="alert"></div></form>
<script>
document.getElementById("f").addEventListener("submit", async (e) => {
  e.preventDefault();
  const go = document.getElementById("go"), err = document.getElementById("err");
  go.disabled = true; err.textContent = "";
  try {
    const r = await fetch(${JSON.stringify(`${base}/api/login`)}, { method: "POST", headers: { "Content-Type": "application/json", "X-SOL-Admin": "1" }, body: JSON.stringify({ password: document.getElementById("pw").value }) });
    if (r.ok) return location.reload();
    err.textContent = (await r.json().catch(() => ({}))).error || "Login failed.";
  } catch { err.textContent = "Network error — try again."; }
  go.disabled = false;
});
</script></body></html>`;
}

async function authed(req: NextRequest, cfg: { path: string; password: string }) {
  return validSession(req.cookies.get(COOKIE)?.value, cfg);
}

const fail = (e: unknown) => {
  if (e instanceof AdminError) return json({ error: e.message }, e.status);
  if (e instanceof SyntaxError) return json({ error: "Bad request." }, 400);
  console.error("admin error", e);
  return json({ error: "Something went wrong." }, 500);
};

export async function GET(req: NextRequest, ctx: Ctx) {
  const g = await gate(ctx);
  if (!g) return notFound();
  const ok = await authed(req, g.cfg);

  if (g.path === "") return reply(ok ? portalHtml(g.base) : loginHtml(g.base), 200, "text/html; charset=utf-8");
  if (TYPES[g.path]) return ok ? reply(ADMIN_FILES[g.path], 200, TYPES[g.path]) : notFound();
  if (!g.path.startsWith("api/")) return notFound();
  if (!ok) return json({ error: "Your session has expired — reload the page and log in again." }, 401);

  try {
    if (g.path === "api/live") return json(await readLiveStore());
    if (g.path === "api/images") return json({ files: await listProductImages() });
    const blob = g.path.match(/^api\/blob\/([0-9a-f]{40})$/);
    if (blob) {
      return reply(await readImage(blob[1]), 200, "image/jpeg", { "Cache-Control": "private, max-age=31536000, immutable" });
    }
  } catch (e) {
    return fail(e);
  }
  return notFound();
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const g = await gate(ctx);
  if (!g) return notFound();
  // Custom header: a form or link on another site can't send it (no CORS preflight is ever approved).
  if (req.headers.get("x-sol-admin") !== "1") return json({ error: "Missing admin header." }, 403);

  const cookieBase = `Path=${g.base}; HttpOnly; Secure; SameSite=Strict`;

  if (g.path === "api/login") {
    const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "unknown";
    if (loginBlocked(ip)) return json({ error: "Too many wrong attempts — wait 15 minutes." }, 429);
    const { password } = (await req.json().catch(() => ({}))) as { password?: unknown };
    if (typeof password !== "string" || !(await safeEqual(password, g.cfg.password))) {
      recordFailure(ip);
      await new Promise((r) => setTimeout(r, 800));
      return json({ error: "Wrong password." }, 401);
    }
    clearFailures(ip);
    const s = await createSession(g.cfg);
    return json({ ok: true }, 200, { "Set-Cookie": `${COOKIE}=${s.token}; Max-Age=${s.maxAge}; ${cookieBase}` });
  }
  if (g.path === "api/logout") return json({ ok: true }, 200, { "Set-Cookie": `${COOKIE}=; Max-Age=0; ${cookieBase}` });

  if (!(await authed(req, g.cfg))) return json({ error: "Your session has expired — reload the page and log in again." }, 401);

  try {
    if (g.path === "api/image") {
      const bytes = new Uint8Array(await req.arrayBuffer());
      return json(await uploadImage(bytes, req.nextUrl.searchParams.get("slug") || "product"));
    }
    if (g.path === "api/publish") return json(await publish((await req.json()) as PublishInput));
  } catch (e) {
    return fail(e);
  }
  return notFound();
}
