"use client";

import Form from "next/form";
import Link from "next/link";
import clsx from "clsx";
import { useId, useRef, useState } from "react";
import { searchDepartments } from "@/data/navigation";
import { ArrowRightIcon, SearchIcon } from "@/components/icons/UiIcons";

type Props = {
  /** dark = on night sections (hero, overlay) · light = on paper */
  tone?: "dark" | "light";
  size?: "md" | "lg";
  autoFocus?: boolean;
  className?: string;
  /** Called after a quick-filter link is followed (e.g. to close an overlay). */
  onNavigate?: () => void;
};

/**
 * Department-aware search. Tabs pick the department (sent as `dept`), the
 * placeholder and the quick filters follow it, and submitting goes to
 * `/search?q=…&dept=…` with client-side navigation.
 */
export function SearchBar({ tone = "dark", size = "md", autoFocus, className, onNavigate }: Props) {
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const uid = useId();
  const dept = searchDepartments[active];
  const dark = tone === "dark";

  const examples = dept.groups.slice(0, 3).map((g) => g.label.toLowerCase());
  const placeholder = `Search ${dept.id === "all" ? "the collection" : dept.label.toLowerCase()} — ${examples.join(", ")}…`;

  const onTabKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const n = searchDepartments.length;
    const next = (active + (e.key === "ArrowRight" ? 1 : n - 1)) % n;
    setActive(next);
    document.getElementById(`${uid}-tab-${next}`)?.focus();
  };

  return (
    <div className={clsx("w-full", className)}>
      {/* departments */}
      <div
        role="tablist"
        aria-label="Search department"
        onKeyDown={onTabKey}
        className={clsx(
          "flex gap-[clamp(16px,2vw,32px)] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          dark ? "text-paper" : "text-night",
        )}
      >
        {searchDepartments.map((d, i) => (
          <button
            key={d.id}
            id={`${uid}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={active === i}
            aria-controls={`${uid}-panel`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => {
              setActive(i);
              input.current?.focus();
            }}
            className={clsx(
              "relative shrink-0 pb-2.5 font-grotesk text-[11.5px] font-semibold tracking-[0.2em] whitespace-nowrap uppercase transition-opacity duration-500",
              active === i ? "opacity-100" : "opacity-45 hover:opacity-80",
            )}
          >
            {d.label}
            <span
              aria-hidden="true"
              className={clsx(
                "absolute inset-x-0 bottom-0 h-px origin-left transition-transform duration-700 ease-luxe",
                dark ? "bg-paper" : "bg-night",
                active === i ? "scale-x-100" : "scale-x-0",
              )}
            />
          </button>
        ))}
      </div>

      {/* field */}
      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${active}`}>
        <Form
          action="/search"
          className={clsx(
            "group/field mt-3 flex items-center gap-3 border transition-[border-color,background-color] duration-500",
            size === "lg" ? "h-[clamp(58px,4.4vw,72px)] pl-5" : "h-14 pl-4",
            dark
              ? "border-paper/25 bg-paper/[0.06] backdrop-blur-md focus-within:border-paper/70 hover:border-paper/45"
              : "border-night/20 bg-white/70 focus-within:border-night/70 hover:border-night/40",
          )}
        >
          <input type="hidden" name="dept" value={dept.id} />
          <SearchIcon className={clsx("h-5 w-5 shrink-0", dark ? "text-paper/70" : "text-night/60")} />
          <label htmlFor={`${uid}-q`} className="sr-only">
            Search {dept.label}
          </label>
          <input
            ref={input}
            id={`${uid}-q`}
            name="q"
            type="search"
            autoFocus={autoFocus}
            autoComplete="off"
            placeholder={placeholder}
            className={clsx(
              "h-full min-w-0 flex-1 bg-transparent font-sans font-medium outline-none focus:outline-none focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden",
              size === "lg" ? "text-[clamp(15px,1.1vw,18px)]" : "text-[15px]",
              dark ? "text-paper placeholder:text-paper/40" : "text-night placeholder:text-night/40",
            )}
          />
          <button
            type="submit"
            className={clsx(
              "group/btn flex h-full shrink-0 items-center gap-3 px-[clamp(18px,1.6vw,28px)] font-grotesk text-[11.5px] font-semibold tracking-[0.2em] uppercase transition-colors duration-500",
              dark ? "bg-paper text-night hover:bg-stone hover:text-paper" : "bg-night text-paper hover:bg-stone",
            )}
          >
            <span className="max-sm:sr-only">Search</span>
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-500 ease-luxe group-hover/btn:translate-x-1" />
          </button>
        </Form>

        {/* quick filters for the active department */}
        <ul key={dept.id} className="mt-3.5 flex flex-wrap gap-x-2 gap-y-2" aria-label={`Popular in ${dept.label}`}>
          {dept.groups.map((g) => (
            <li key={g.href} className="animate-[chip-in_0.6s_var(--ease-luxe)_both]">
              <Link
                href={g.href}
                onClick={onNavigate}
                className={clsx(
                  "inline-block border px-3 py-1.5 font-sans text-[12.5px] font-medium transition-colors duration-500",
                  dark
                    ? "border-paper/15 bg-night/60 text-paper/75 backdrop-blur-sm hover:border-paper/60 hover:text-paper"
                    : "border-night/12 text-night/70 hover:border-night/50 hover:text-night",
                )}
              >
                {g.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
