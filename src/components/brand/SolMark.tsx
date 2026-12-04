import type { SVGProps } from "react";

/**
 * The S.O.L wordmark, redrawn as vector geometry from the supplied logo
 * (ASSETS/SOL_LOGO.jpg) so it stays razor-sharp at any size.
 * Each glyph is its own <g data-mark-part> so it can be animated separately.
 */

/** Rounded rectangle as a path segment (for the O's outer/inner contours). */
function rr(x: number, y: number, w: number, h: number, rx: number, ry: number) {
  return `M${x + rx},${y}H${x + w - rx}A${rx},${ry} 0 0 1 ${x + w},${y + ry}V${y + h - ry}A${rx},${ry} 0 0 1 ${x + w - rx},${y + h}H${x + rx}A${rx},${ry} 0 0 1 ${x},${y + h - ry}V${y + ry}A${rx},${ry} 0 0 1 ${x + rx},${y}Z`;
}

const S =
  "M10,1H49L42,10.5H13V15.5H41Q51,15.5 51,23.5V30Q51,38.5 41,38.5H0L7,28.5H40V23.5H12Q1,23.5 1,15V10Q1,1 10,1Z";
const O = `${rr(74, 0.5, 52.5, 38.5, 20, 17.5)}${rr(86.2, 10.4, 30.2, 18.6, 9, 8)}`;
const L = "M152,1H164V28.6H192.6L186,38.5H152Z";
const DOTS = [
  { cx: 62.6, cy: 33.3, r: 5.6 },
  { cx: 140.6, cy: 33.3, r: 5.6 },
];

/**
 * Raw geometry of the mark (viewBox units), shared with the intro's WebGL
 * particle system so particles land exactly on the vector logo.
 */
export const MARK = { width: 193, height: 39.5, paths: [S, O, L], dots: DOTS } as const;

export function SolMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox={`0 0 ${MARK.width} ${MARK.height}`} fill="currentColor" role="img" aria-label="S.O.L" {...props}>
      <g data-mark-part>
        <path d={S} />
      </g>
      <g data-mark-part>
        <circle {...DOTS[0]} />
      </g>
      <g data-mark-part>
        <path d={O} fillRule="evenodd" />
      </g>
      <g data-mark-part>
        <circle {...DOTS[1]} />
      </g>
      <g data-mark-part>
        <path d={L} />
      </g>
    </svg>
  );
}
