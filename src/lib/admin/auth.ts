/**
 * Hosted admin — secret URL + password check, run on the Worker (never in the
 * browser, so neither value is ever sent to visitors).
 *
 * Config (Cloudflare secrets; `.env.local` for `next dev`):
 *   ADMIN_PATH      the random part of /admin/<ADMIN_PATH> (≥ 32 chars, else the admin is off)
 *   ADMIN_PASSWORD  the login password (≥ 12 chars, else the admin is off)
 *
 * A login sets an HttpOnly cookie holding an expiry time signed with HMAC-SHA256.
 * The signing key is derived from both secrets, so changing either one logs
 * everybody out.
 */

const SESSION_HOURS = 8;
export const COOKIE = "sol_admin";

const enc = new TextEncoder();

export function adminConfig() {
  const path = process.env.ADMIN_PATH ?? "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (path.length < 32 || password.length < 12 || !/^[A-Za-z0-9_-]+$/.test(path)) return null;
  return { path, password };
}

const toHex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

async function sha256(text: string) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(text)));
}

/** Compare two strings without leaking where they differ (hash first so lengths match). */
export async function safeEqual(a: string, b: string) {
  const [x, y] = await Promise.all([sha256(a), sha256(b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

async function sign(value: string, cfg: { path: string; password: string }) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(`sol-admin-session|${cfg.path}|${cfg.password}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, enc.encode(value)));
}

export async function createSession(cfg: { path: string; password: string }) {
  const exp = String(Date.now() + SESSION_HOURS * 3600_000);
  return { token: `${exp}.${await sign(exp, cfg)}`, maxAge: SESSION_HOURS * 3600 };
}

export async function validSession(token: string | undefined, cfg: { path: string; password: string }) {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !(Number(exp) > Date.now())) return false;
  return safeEqual(sig, await sign(exp, cfg));
}

/* Failed-login limiter. Per Worker instance (no database), so it slows down
   guessing rather than counting globally — the random 64-char URL and a long
   random password are the real protection. */
const failures = new Map<string, { count: number; until: number }>();
const WINDOW = 15 * 60_000;
const MAX_FAILURES = 8;

export function loginBlocked(ip: string) {
  const f = failures.get(ip);
  if (!f) return false;
  if (f.until < Date.now()) {
    failures.delete(ip);
    return false;
  }
  return f.count >= MAX_FAILURES;
}

export function recordFailure(ip: string) {
  const f = failures.get(ip);
  if (!f || f.until < Date.now()) failures.set(ip, { count: 1, until: Date.now() + WINDOW });
  else f.count++;
  if (failures.size > 5000) failures.clear(); // never grow without bound
}

export const clearFailures = (ip: string) => void failures.delete(ip);
