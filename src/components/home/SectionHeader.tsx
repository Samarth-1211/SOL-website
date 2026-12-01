import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons/UiIcons";

export function SectionHeader({
  title,
  subtitle,
  href,
  linkLabel = "View all",
  children,
}: {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  /** Extra controls on the right (e.g. rail arrows). */
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-6 md:mb-8">
      <div>
        <h2 data-reveal-text className="text-[22px] font-semibold tracking-[-0.01em] md:text-[28px]">
          {title}
        </h2>
        {subtitle && (
          <p data-reveal className="mt-1.5 text-[14px] text-muted">
            {subtitle}
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-4">
        {href && (
          <Link href={href} className="group inline-flex items-center gap-1.5 text-[13px] font-semibold tracking-wide">
            <span className="link-underline pb-0.5">{linkLabel}</span>
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
        {children}
      </div>
    </div>
  );
}
