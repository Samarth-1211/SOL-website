import type { SVGProps } from "react";

/**
 * Hairline garment pictograms matching the hero art direction.
 * 32×32 grid, 1.1 stroke, round joins — all inherit currentColor.
 */
const paths = {
  shirt: (
    <>
      <path d="M11 4.5 7 6.3 3.8 12.6l3 1.6 1.5-2.4V28h15.4V11.8l1.5 2.4 3-1.6L25 6.3l-4-1.8-5 4.3Z" />
      <path d="M11 4.5 13.2 10l2.8-1.2L18.8 10 21 4.5" />
      <path d="M16 8.8V28" />
      <circle cx="17.4" cy="13" r=".35" />
      <circle cx="17.4" cy="17.5" r=".35" />
      <circle cx="17.4" cy="22" r=".35" />
      <path d="M19.6 13.6h2.2v2.4h-2.2z" />
    </>
  ),
  polo: (
    <>
      <path d="M11.4 5.2 6.2 7.2 3.6 13.4l3.8 1.5 1.4-2.3V28h14.4V12.6l1.4 2.3 3.8-1.5-2.6-6.2-5.2-2" />
      <path d="M11.4 5.2 13.6 9.4 16 7.6l2.4 1.8 2.2-4.2" />
      <path d="M11.4 5.2c1.4.9 3 1.3 4.6 1.3s3.2-.4 4.6-1.3" />
      <path d="M16 7.6v5.2" />
      <circle cx="16.9" cy="10" r=".35" />
      <circle cx="16.9" cy="12" r=".35" />
    </>
  ),
  jeans: (
    <>
      <path d="M8.5 4h15l1.8 24h-6.4L16 13.2 13.1 28H6.7L8.5 4Z" />
      <path d="M8.3 7h15.4" />
      <path d="M16 7v6.2" />
      <path d="M9.4 7c.2 2.2 1.4 3.6 3.4 3.8M22.6 7c-.2 2.2-1.4 3.6-3.4 3.8" />
    </>
  ),
  hoodie: (
    <>
      <path d="M10 9.2 6 11 3.6 21.6l3.2.7 1.6-5.4V28h15.2V16.9l1.6 5.4 3.2-.7L26 11l-4-1.8" />
      <path d="M10.2 10.2C9.4 5.4 12 3.4 16 3.4s6.6 2 5.8 6.8" />
      <path d="M11.6 9.6c1.1 2.2 2.6 3.2 4.4 3.2s3.3-1 4.4-3.2" />
      <path d="M14.6 12.6v3.6M17.4 12.6v3.6" />
      <path d="M11.8 20.2h8.4l1.2 4.2h-10.8z" />
    </>
  ),
  sweater: (
    <>
      <path d="M11.5 5 6.6 6.8 3.8 23.4l3.4.6 1.6-11.6V28h14.4V12.4l1.6 11.6 3.4-.6L25.4 6.8 20.5 5c-1.3 1.6-2.8 2.4-4.5 2.4S12.8 6.6 11.5 5Z" />
      <path d="M12.6 5.4c1 1.2 2.1 1.8 3.4 1.8s2.4-.6 3.4-1.8" />
      <path d="M8.8 25.6h14.4M4.1 21.8l3.4.6M27.9 21.8l-3.4.6" />
    </>
  ),
  sneaker: (
    <>
      <path d="M3.4 21.6V15l5.2-1.4 3.6-3.4 5.4 4.6c3.2.8 6.4 1.2 8.8 1.8 1.6.4 2.4 1.6 2.4 3.4v1.6Z" />
      <path d="M3.4 21.6h25.4v1.2c0 .9-.7 1.6-1.6 1.6H5c-.9 0-1.6-.7-1.6-1.6Z" />
      <path d="m11.2 13.4 1.8 1.8M13 11.9l1.8 1.8M14.9 13.6l1.6 1.6" />
      <path d="M3.4 18.6c4.4 0 8 .4 11.6 1.4" />
    </>
  ),
  belt: (
    <>
      <path d="M2.6 13.2h17.2v5.6H2.6M24.4 13.2h5v5.6h-5" />
      <rect x="19.8" y="11.6" width="4.6" height="8.8" rx=".6" />
      <path d="M19.8 16h3.2" />
      <circle cx="10" cy="16" r=".45" />
      <circle cx="13" cy="16" r=".45" />
      <circle cx="7" cy="16" r=".45" />
    </>
  ),
} as const;

export type CategoryIconName = keyof typeof paths;

export function CategoryIcon({
  name,
  ...props
}: { name: CategoryIconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
