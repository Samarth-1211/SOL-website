import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import clsx from "clsx";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { ListingGrid } from "@/components/shop/ListingGrid";
import { listingParams, resolveListing } from "@/data/shop";
import { withImages } from "@/lib/images";

// Unknown URLs fall through to notFound() below (dynamicParams isn't
// available with Cache Components).
export function generateStaticParams() {
  return listingParams();
}

export async function generateMetadata({ params }: PageProps<"/shop/[[...slug]]">): Promise<Metadata> {
  const { slug } = await params;
  const listing = resolveListing(slug);
  return listing ? { title: `${listing.title} — Men's` } : {};
}

export default async function ShopPage({ params }: PageProps<"/shop/[[...slug]]">) {
  const { slug } = await params;
  const listing = resolveListing(slug);
  if (!listing) notFound();

  return (
    <main className="container-x pt-6 md:pt-8">
      <Breadcrumbs crumbs={listing.crumbs} />

      <header className="mt-6 md:mt-8">
        <h1 data-reveal-text className="text-[28px] font-semibold tracking-[-0.02em] md:text-[40px]">{listing.title}</h1>
        {listing.intro && <p className="mt-2 text-[15px] text-muted">{listing.intro}</p>}
      </header>

      <nav aria-label="Categories" className="mt-6">
        <ul className="rail -mx-4 scroll-px-4 gap-2 px-4 md:mx-0 md:flex md:flex-wrap md:px-0">
          {listing.chips.map((chip) => (
            <li key={chip.href}>
              <Link
                href={chip.href}
                aria-current={chip.active ? "page" : undefined}
                className={clsx(
                  "inline-flex h-10 items-center border px-4 text-[13px] whitespace-nowrap transition-colors",
                  chip.active ? "border-ink bg-ink text-white" : "border-line hover:border-ink",
                )}
              >
                {chip.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6">
        <ListingGrid products={listing.products.map(withImages)} />
      </div>
    </main>
  );
}
