import Image from "next/image";
import clsx from "clsx";
import { SolMark } from "@/components/brand/SolMark";

/**
 * Fills its (positioned) parent with an image, or a quiet branded
 * placeholder when the image hasn't been added to /public yet.
 */
export function SmartImage({
  src,
  alt,
  sizes,
  className,
  preload,
  label,
}: {
  src?: string;
  alt: string;
  sizes: string;
  className?: string;
  preload?: boolean;
  /** Shown on the placeholder, e.g. the product or category name. */
  label?: string;
}) {
  if (!src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={clsx("absolute inset-0 flex flex-col items-center justify-center gap-3 bg-placeholder", className)}
      >
        <SolMark aria-hidden="true" className="h-4 w-auto text-ink/15" />
        {label && <span className="px-4 text-center text-[11px] tracking-wide text-ink/35">{label}</span>}
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      className={clsx("object-cover", className)}
    />
  );
}
