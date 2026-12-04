// Writes src/data/public-files.json — every file path under /public.
// Runs before dev/build so src/lib/images.ts can check whether an image exists
// without touching the filesystem at request time (Cloudflare Workers has none).
import { readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const publicDir = path.join(root, "public");

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : ["/" + path.relative(publicDir, full).split(path.sep).join("/")];
  });
}

const files = walk(publicDir).sort();
writeFileSync(path.join(root, "src/data/public-files.json"), JSON.stringify(files, null, 2) + "\n");
console.log(`public-files.json: ${files.length} files`);
