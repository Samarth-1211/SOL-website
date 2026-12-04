"use client";

import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

/**
 * Client-side bag + wishlist, persisted in localStorage. This is a stand-in
 * until the checkout/payment provider is chosen; the shape (slug, size,
 * colour, qty) maps directly onto a real cart API later.
 */
export type BagLine = { slug: string; size: string; colour: string; qty: number };

type BagState = {
  lines: BagLine[];
  count: number;
  add: (line: Omit<BagLine, "qty">) => void;
  setQty: (index: number, qty: number) => void;
  remove: (index: number) => void;
  /** Empty the bag (after an order is sent). */
  clear: () => void;
  wishlist: string[];
  toggleWish: (slug: string) => void;
  /** Latest "added to bag" notice for the toast. */
  notice: { slug: string; size: string; at: number } | null;
  clearNotice: () => void;
};

const BagContext = createContext<BagState | null>(null);

const BAG_KEY = "sol.bag.v1";
const WISH_KEY = "sol.wishlist.v1";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — the bag still works for this visit */
  }
}

export function BagProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<BagLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [notice, setNotice] = useState<BagState["notice"]>(null);

  useEffect(() => {
    // Restore after mount so server and client markup match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLines(read<BagLine[]>(BAG_KEY, []));
    setWishlist(read<string[]>(WISH_KEY, []));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) write(BAG_KEY, lines);
  }, [lines, hydrated]);

  useEffect(() => {
    if (hydrated) write(WISH_KEY, wishlist);
  }, [wishlist, hydrated]);

  const add = useCallback<BagState["add"]>((line) => {
    setLines((prev) => {
      const i = prev.findIndex((l) => l.slug === line.slug && l.size === line.size && l.colour === line.colour);
      if (i === -1) return [...prev, { ...line, qty: 1 }];
      return prev.map((l, j) => (j === i ? { ...l, qty: Math.min(l.qty + 1, 10) } : l));
    });
    setNotice({ slug: line.slug, size: line.size, at: Date.now() });
  }, []);

  const setQty = useCallback<BagState["setQty"]>((index, qty) => {
    setLines((prev) =>
      qty <= 0 ? prev.filter((_, j) => j !== index) : prev.map((l, j) => (j === index ? { ...l, qty: Math.min(qty, 10) } : l)),
    );
  }, []);

  const remove = useCallback<BagState["remove"]>((index) => {
    setLines((prev) => prev.filter((_, j) => j !== index));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const toggleWish = useCallback((slug: string) => {
    setWishlist((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  }, []);

  const clearNotice = useCallback(() => setNotice(null), []);

  const value = useMemo<BagState>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      add,
      setQty,
      remove,
      clear,
      wishlist,
      toggleWish,
      notice,
      clearNotice,
    }),
    [lines, add, setQty, remove, clear, wishlist, toggleWish, notice, clearNotice],
  );

  return <BagContext value={value}>{children}</BagContext>;
}

export function useBag() {
  const ctx = use(BagContext);
  if (!ctx) throw new Error("useBag must be used inside <BagProvider>");
  return ctx;
}
