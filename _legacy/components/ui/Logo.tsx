import Link from "next/link";
import clsx from "clsx";
import { SolMark } from "@/components/brand/SolMark";

export function Logo({ className, tagline = true }: { className?: string; tagline?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="S.O.L — Soul of Lifestyle, home"
      className={clsx("group inline-flex flex-col items-center leading-none xl:items-start", className)}
    >
      <SolMark
        aria-hidden="true"
        className="h-[clamp(17px,1.7vw,30px)] w-auto text-current transition-opacity duration-500 group-hover:opacity-70"
      />
      {tagline && (
        <span className="mt-[0.9em] hidden w-full justify-between font-sans text-[clamp(7px,0.5vw,9px)] font-semibold opacity-60 uppercase xl:flex">
          {"Soul of Lifestyle".split("").map((ch, i) => (
            <span key={i}>{ch === " " ? " " : ch}</span>
          ))}
        </span>
      )}
    </Link>
  );
}
