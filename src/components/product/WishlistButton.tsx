"use client";

import clsx from "clsx";
import { HeartIcon } from "@/components/icons/UiIcons";
import { useBag } from "@/components/bag/BagProvider";

export function WishlistButton({ slug, name, className }: { slug: string; name: string; className?: string }) {
  const { wishlist, toggleWish } = useBag();
  const saved = wishlist.includes(slug);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        toggleWish(slug);
      }}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      className={clsx("inline-flex size-9 items-center justify-center transition-transform active:scale-90", className)}
    >
      <HeartIcon className={clsx("size-5", saved && "fill-ink")} />
    </button>
  );
}
