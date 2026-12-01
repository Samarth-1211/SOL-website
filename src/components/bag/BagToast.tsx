"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CheckIcon, CloseIcon } from "@/components/icons/UiIcons";
import { useBag } from "./BagProvider";
import type { SearchItem } from "@/components/layout/Header";

/** Small confirmation that slides up after "Add to bag". */
export function BagToast({ index }: { index: SearchItem[] }) {
  const { notice, clearNotice, count } = useBag();

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(clearNotice, 4000);
    return () => window.clearTimeout(id);
  }, [notice, clearNotice]);

  if (!notice) return null;
  const item = index.find((p) => p.slug === notice.slug);

  return (
    <div
      key={notice.at}
      role="status"
      className="fixed inset-x-4 bottom-4 z-50 animate-[toast-in_0.3s_ease] border border-line bg-white p-4 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.25)] sm:right-6 sm:bottom-6 sm:left-auto sm:w-[360px]"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-ink text-white">
          <CheckIcon className="size-4" />
        </span>
        <div className="min-w-0 flex-1 text-[13px]">
          <p className="font-semibold">Added to your bag</p>
          {item && (
            <p className="mt-0.5 truncate text-muted">
              {item.name} · {notice.size}
            </p>
          )}
        </div>
        <button type="button" onClick={clearNotice} aria-label="Dismiss" className="-mt-1 -mr-1 inline-flex size-8 items-center justify-center">
          <CloseIcon className="size-4" />
        </button>
      </div>
      <Link
        href="/bag"
        onClick={clearNotice}
        className="mt-4 flex h-11 items-center justify-center bg-ink text-[12px] font-semibold tracking-[0.08em] text-white uppercase hover:bg-black/80"
      >
        View bag ({count})
      </Link>
    </div>
  );
}
