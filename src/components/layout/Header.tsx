"use client";

import Link from "next/link";
import Image from "next/image";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { SolMark } from "@/components/brand/SolMark";
import {
  BagIcon,
  ChevronDownIcon,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from "@/components/icons/UiIcons";
import { useBag } from "@/components/bag/BagProvider";
import { SoundToggle } from "@/components/layout/SoundToggle";
import { announcements } from "@/data/home";
import { categoriesIn, departments, formatPrice, type DepartmentId } from "@/data/catalog";

export type SearchItem = {
  slug: string;
  name: string;
  price: number;
  category: string;
  image?: string;
};

const topLinks = [
  { label: "New In", href: "/shop/new-in" },
  ...departments.map((d) => ({ label: d.label, href: `/shop/${d.id}`, dept: d.id })),
  { label: "Bestsellers", href: "/shop/bestsellers" },
  { label: "The Ramp", href: "/ramp" },
] as { label: string; href: string; dept?: DepartmentId }[];

function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [locked]);
}

/** Slide the header away while scrolling down, bring it back on any scroll up. */
function useHideOnScroll(pinned: boolean) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 240);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return hidden && !pinned;
}

/* ------------------------------------------------------------------ */
/*  Announcement bar                                                   */
/* ------------------------------------------------------------------ */
function AnnouncementBar() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((n) => (n + 1) % announcements.length), 4500);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="bg-ink text-white">
      <div className="container-x flex h-9 items-center justify-center text-[12px] tracking-wide">
        {/* Desktop: all messages. Mobile: rotate one at a time. */}
        <ul className="hidden gap-10 md:flex">
          {announcements.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
        <p key={i} className="animate-[fade_0.5s_ease] md:hidden" aria-live="polite">
          {announcements[i]}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Header                                                             */
/* ------------------------------------------------------------------ */
export function Header({ searchIndex }: { searchIndex: SearchItem[] }) {
  const { count, wishlist } = useBag();
  const [mega, setMega] = useState<DepartmentId | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);

  useScrollLock(drawer || search);
  const hidden = useHideOnScroll(mega !== null || drawer || search);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearch(false);
        setDrawer(false);
        setMega(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openMega = (id: DepartmentId | null) => {
    window.clearTimeout(closeTimer.current);
    setMega(id);
  };
  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMega(null), 120);
  };

  return (
    <>
      <AnnouncementBar />
      <header
        className={clsx(
          "sticky top-0 z-40 border-b border-line bg-white transition-transform duration-500 ease-[var(--ease-out-soft)]",
          hidden && "-translate-y-full",
        )}
        onMouseLeave={scheduleClose}
      >
        <div className="container-x flex h-16 items-center gap-2 sm:gap-6">
          {/* Mobile: menu + search on the left */}
          <div className="flex flex-1 items-center sm:gap-1 lg:hidden">
            <IconButton label="Open menu" onClick={() => setDrawer(true)}>
              <MenuIcon className="size-6" />
            </IconButton>
            <IconButton label="Search" onClick={() => setSearch(true)}>
              <SearchIcon className="size-[22px]" />
            </IconButton>
          </div>

          <Link href="/" aria-label="S.O.L — home" className="shrink-0" onClick={() => setMega(null)}>
            <SolMark aria-hidden="true" className="h-auto w-[min(34vw,140px)] sm:h-[18px] sm:w-auto lg:h-5" />
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Main" className="hidden h-full flex-1 lg:block">
            <ul className="flex h-full items-center gap-7 pl-6">
              {topLinks.map((link) => (
                <li
                  key={link.href}
                  className="h-full"
                  onMouseEnter={() => openMega(link.dept ?? null)}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMega(null)}
                    onFocus={() => openMega(link.dept ?? null)}
                    aria-expanded={link.dept ? mega === link.dept : undefined}
                    className={clsx(
                      "relative flex h-full items-center text-[13px] font-medium tracking-wide transition-colors",
                      "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:bg-ink after:transition-transform after:duration-300",
                      link.dept && mega === link.dept ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Right-hand actions */}
          <div className="flex flex-1 items-center justify-end sm:gap-1 lg:flex-none">
            <button
              type="button"
              onClick={() => setSearch(true)}
              className="mr-3 hidden h-10 w-56 items-center gap-2.5 border-b border-ink/25 text-left text-[13px] text-muted transition-colors hover:border-ink lg:flex xl:w-64"
            >
              <SearchIcon className="size-[18px] text-ink" />
              Search products
            </button>
            <SoundToggle />
            <IconButton label="Account" href="/account" className="max-sm:hidden">
              <UserIcon className="size-[22px]" />
            </IconButton>
            <IconButton label={`Wishlist (${wishlist.length})`} href="/wishlist" className="max-sm:hidden">
              <HeartIcon className="size-[22px]" />
              <Badge n={wishlist.length} />
            </IconButton>
            <IconButton label={`Bag (${count})`} href="/bag">
              <BagIcon className="size-[22px]" />
              <Badge n={count} />
            </IconButton>
          </div>
        </div>

        {/* Mega menu */}
        {departments.map((d) => (
          <div
            key={d.id}
            onMouseEnter={() => openMega(d.id)}
            className={clsx(
              "absolute inset-x-0 top-full hidden border-b border-line bg-white shadow-[0_12px_24px_-16px_rgba(0,0,0,0.18)] lg:block",
              mega === d.id ? "visible opacity-100" : "invisible opacity-0",
              "transition-opacity duration-200",
            )}
          >
            <div className="container-x grid grid-cols-[200px_1fr] gap-12 py-10">
              <div>
                <p className="eyebrow mb-4 text-muted">Featured</p>
                <ul className="space-y-2.5 text-[14px]">
                  <li><MegaLink href="/shop/new-in" onClick={() => setMega(null)}>New In</MegaLink></li>
                  <li><MegaLink href="/shop/bestsellers" onClick={() => setMega(null)}>Bestsellers</MegaLink></li>
                  <li><MegaLink href={`/shop/${d.id}`} onClick={() => setMega(null)}>View all {d.label}</MegaLink></li>
                </ul>
              </div>
              <div>
                <p className="eyebrow mb-4 text-muted">Shop by category</p>
                <ul className="grid grid-flow-col grid-rows-5 gap-x-12 gap-y-2.5 text-[14px] justify-start">
                  {categoriesIn(d.id).map((cat) => (
                    <li key={cat.slug}>
                      <MegaLink href={`/shop/${d.id}/${cat.slug}`} onClick={() => setMega(null)}>
                        {cat.label}
                      </MegaLink>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </header>

      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} />
      <SearchPanel open={search} onClose={() => setSearch(false)} index={searchIndex} />
    </>
  );
}

function MegaLink({ href, onClick, children }: { href: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <Link href={href} onClick={onClick} className="link-underline pb-0.5 text-ink/80 hover:text-ink">
      {children}
    </Link>
  );
}

function Badge({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="absolute top-1 right-0.5 flex size-4 items-center justify-center rounded-full bg-ink text-[9px] font-semibold text-white">
      {n > 9 ? "9+" : n}
    </span>
  );
}

function IconButton({
  label,
  href,
  onClick,
  className,
  children,
}: {
  label: string;
  href?: string;
  onClick?: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  const cls = clsx("relative inline-flex size-10 items-center justify-center transition-opacity hover:opacity-60", className);
  if (href)
    return (
      <Link href={href} aria-label={label} className={cls}>
        {children}
      </Link>
    );
  return (
    <button type="button" aria-label={label} onClick={onClick} className={cls}>
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Mobile drawer                                                      */
/* ------------------------------------------------------------------ */
function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [expanded, setExpanded] = useState<DepartmentId | null>("clothing");
  return (
    <div data-lenis-prevent className={clsx("fixed inset-0 z-50 lg:hidden", open ? "visible" : "invisible delay-300")} aria-hidden={!open}>
      <div
        className={clsx("absolute inset-0 bg-black/40 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={clsx(
          "absolute inset-y-0 left-0 flex w-[min(88vw,380px)] flex-col bg-white transition-transform duration-300 ease-[var(--ease-out-soft)]",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-4">
          <SolMark aria-hidden="true" className="h-[18px] w-auto" />
          <button type="button" aria-label="Close menu" onClick={onClose} className="inline-flex size-10 items-center justify-center">
            <CloseIcon className="size-6" />
          </button>
        </div>
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-4 py-2">
          <ul className="divide-y divide-line">
            <li>
              <Link href="/shop/new-in" onClick={onClose} className="flex h-14 items-center text-[15px] font-medium">
                New In
              </Link>
            </li>
            {departments.map((d) => (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => setExpanded(expanded === d.id ? null : d.id)}
                  aria-expanded={expanded === d.id}
                  className="flex h-14 w-full items-center justify-between text-[15px] font-medium"
                >
                  {d.label}
                  <ChevronDownIcon className={clsx("size-5 transition-transform", expanded === d.id && "rotate-180")} />
                </button>
                <div className={clsx("grid transition-[grid-template-rows] duration-300", expanded === d.id ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                  <ul className="overflow-hidden">
                    <li>
                      <Link href={`/shop/${d.id}`} onClick={onClose} className="block py-2.5 text-[14px] font-medium">
                        View all
                      </Link>
                    </li>
                    {categoriesIn(d.id).map((cat) => (
                      <li key={cat.slug}>
                        <Link href={`/shop/${d.id}/${cat.slug}`} onClick={onClose} className="block py-2.5 text-[14px] text-ink/75">
                          {cat.label}
                        </Link>
                      </li>
                    ))}
                    <li className="h-3" />
                  </ul>
                </div>
              </li>
            ))}
            <li>
              <Link href="/shop/bestsellers" onClick={onClose} className="flex h-14 items-center text-[15px] font-medium">
                Bestsellers
              </Link>
            </li>
            <li>
              <Link href="/ramp" onClick={onClose} className="flex h-14 items-center justify-between text-[15px] font-medium">
                The Ramp
                <span className="eyebrow text-muted">3D</span>
              </Link>
            </li>
          </ul>
        </nav>
        <div className="grid grid-cols-2 gap-2 border-t border-line p-4 text-[13px]">
          <Link href="/account" onClick={onClose} className="flex h-11 items-center justify-center gap-2 border border-line">
            <UserIcon className="size-5" /> Account
          </Link>
          <Link href="/wishlist" onClick={onClose} className="flex h-11 items-center justify-center gap-2 border border-line">
            <HeartIcon className="size-5" /> Wishlist
          </Link>
        </div>
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Search panel                                                       */
/* ------------------------------------------------------------------ */
const popularSearches = [
  { label: "Shirts", href: "/shop/clothing/shirts" },
  { label: "Printed shirts", href: "/shop/clothing/shirts" },
  { label: "Sweatshirts", href: "/shop/clothing/sweatshirts" },
  { label: "Half-zips", href: "/shop/clothing/pullovers" },
  { label: "Jeans", href: "/shop/clothing/jeans" },
  { label: "Sneakers", href: "/shop/footwear/sneakers" },
  { label: "Track pants", href: "/shop/clothing/joggers" },
  { label: "Wide-leg trousers", href: "/shop/clothing/trousers" },
];

function SearchPanel({ open, onClose, index }: { open: boolean; onClose: () => void; index: SearchItem[] }) {
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) window.setTimeout(() => input.current?.focus(), 50);
  }, [open]);

  const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = terms.length
    ? index.filter((p) => terms.every((t) => `${p.name} ${p.category}`.toLowerCase().includes(t))).slice(0, 8)
    : [];

  const close = () => {
    onClose();
    setQ("");
  };

  return (
    <div data-lenis-prevent className={clsx("fixed inset-0 z-50", open ? "visible" : "invisible delay-200")} aria-hidden={!open}>
      <div className={clsx("absolute inset-0 bg-black/40 transition-opacity duration-200", open ? "opacity-100" : "opacity-0")} onClick={close} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className={clsx(
          "absolute inset-x-0 top-0 max-h-[100dvh] overflow-y-auto bg-white transition-transform duration-300 ease-[var(--ease-out-soft)]",
          open ? "translate-y-0" : "-translate-y-full",
        )}
      >
        <div className="container-x py-5 md:py-8">
          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center gap-3 border-b-2 border-ink pb-3"
          >
            <SearchIcon className="size-6 shrink-0" />
            <input
              ref={input}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search shirts, sweatshirts, track pants…"
              aria-label="Search products"
              className="min-w-0 flex-1 bg-transparent text-[18px] outline-none placeholder:text-muted md:text-[22px]"
            />
            <button type="button" onClick={close} aria-label="Close search" className="inline-flex size-10 items-center justify-center">
              <CloseIcon className="size-6" />
            </button>
          </form>

          {!terms.length && (
            <div className="py-8">
              <p className="eyebrow mb-4 text-muted">Popular searches</p>
              <ul className="flex flex-wrap gap-2">
                {popularSearches.map((s) => (
                  <li key={s.label}>
                    <Link href={s.href} onClick={close} className="inline-flex h-10 items-center border border-line px-4 text-[13px] transition-colors hover:border-ink">
                      {s.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {terms.length > 0 && (
            <div className="py-8">
              <p className="eyebrow mb-5 text-muted" aria-live="polite">
                {results.length ? `${results.length} product${results.length > 1 ? "s" : ""}` : `No results for “${q.trim()}”`}
              </p>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4 lg:grid-cols-8">
                {results.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/product/${p.slug}`} onClick={close} className="group block">
                      <div className="relative aspect-[4/5] overflow-hidden bg-placeholder">
                        {p.image ? (
                          <Image src={p.image} alt={p.name} fill sizes="(min-width:1024px) 12vw, 45vw" className="object-cover" />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <SolMark aria-hidden="true" className="h-3 w-auto text-ink/15" />
                          </div>
                        )}
                      </div>
                      <p className="mt-2 text-[13px] leading-snug group-hover:underline">{p.name}</p>
                      <p className="mt-0.5 text-[13px] text-muted">{formatPrice(p.price)}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
