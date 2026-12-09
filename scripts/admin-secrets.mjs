// npm run admin:secrets — prints a fresh random admin URL key and password.
// Copy them into Cloudflare (Workers → sol-website → Settings → Variables and
// Secrets, type "Secret") as ADMIN_PATH and ADMIN_PASSWORD. Nothing is saved.
import { randomInt } from "node:crypto";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
const random = (n) => Array.from({ length: n }, () => CHARS[randomInt(CHARS.length)]).join("");

const path = random(64);
const password = random(24);

console.log(`
  ADMIN_PATH      ${path}
  ADMIN_PASSWORD  ${password}

  Admin URL:  https://<your-domain>/admin/${path}
`);
