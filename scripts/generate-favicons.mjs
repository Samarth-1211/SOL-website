/**
 * Generates the browser-tab / home-screen icons from the S.O.L vector mark
 * (same geometry as src/components/brand/SolMark.tsx): white wordmark on a
 * black square, matching ASSETS/SOL_LOGO.jpg.
 *
 * Outputs (Next.js metadata file conventions):
 *   src/app/icon.svg        — modern browsers (crisp at any size)
 *   src/app/favicon.ico     — legacy /favicon.ico (16, 32, 48 px)
 *   src/app/apple-icon.png  — iOS home screen (180 px)
 *
 * Run: node scripts/generate-favicons.mjs
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const appDir = fileURLToPath(new URL("../src/app/", import.meta.url));

function rr(x, y, w, h, rx, ry) {
  return `M${x + rx},${y}H${x + w - rx}A${rx},${ry} 0 0 1 ${x + w},${y + ry}V${y + h - ry}A${rx},${ry} 0 0 1 ${x + w - rx},${y + h}H${x + rx}A${rx},${ry} 0 0 1 ${x},${y + h - ry}V${y + ry}A${rx},${ry} 0 0 1 ${x + rx},${y}Z`;
}
const S =
  "M10,1H49L42,10.5H13V15.5H41Q51,15.5 51,23.5V30Q51,38.5 41,38.5H0L7,28.5H40V23.5H12Q1,23.5 1,15V10Q1,1 10,1Z";
const O = `${rr(74, 0.5, 52.5, 38.5, 20, 17.5)}${rr(86.2, 10.4, 30.2, 18.6, 9, 8)}`;
const L = "M152,1H164V28.6H192.6L186,38.5H152Z";
const MARK_W = 193;
const MARK_H = 39.5;

/** Square icon: black tile, wordmark centred with a small side margin. */
function iconSvg({ radius = 0, margin = 0.1 } = {}) {
  const size = 256;
  const scale = (size * (1 - margin * 2)) / MARK_W;
  const tx = (size - MARK_W * scale) / 2;
  const ty = (size - MARK_H * scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="#000"/>
  <g fill="#fff" transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(4)})">
    <path d="${S}"/>
    <circle cx="62.6" cy="33.3" r="5.6"/>
    <path d="${O}" fill-rule="evenodd"/>
    <circle cx="140.6" cy="33.3" r="5.6"/>
    <path d="${L}"/>
  </g>
</svg>
`;
}

// Tab icon: tight margin so the wordmark stays as large as possible at 16px.
const tabSvg = iconSvg({ radius: 40, margin: 0.08 });
writeFileSync(appDir + "icon.svg", tabSvg);

const png = (svg, size) =>
  sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png().toBuffer();

// favicon.ico — PNG-compressed entries (supported by all current browsers).
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => png(tabSvg, s)));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const entries = sizes.map((s, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0);
  e.writeUInt8(s, 1);
  e.writeUInt8(0, 2);
  e.writeUInt8(0, 3);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(images[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += images[i].length;
  return e;
});
writeFileSync(appDir + "favicon.ico", Buffer.concat([header, ...entries, ...images]));

// Apple touch icon — iOS rounds corners itself, so a square tile with more breathing room.
writeFileSync(appDir + "apple-icon.png", await png(iconSvg({ margin: 0.16 }), 180));

console.log("Favicons written to src/app/");
