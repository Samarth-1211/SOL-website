import Link from "next/link";
import { SmartImage } from "@/components/ui/SmartImage";
import { SectionHeader } from "./SectionHeader";
import { getCategory, type Category } from "@/data/catalog";
import { featuredCategories } from "@/data/home";
import { existing } from "@/lib/images";

/** "Shop by category" — swipe rail on phones, 4-column grid on desktop. */
export function CategoryGrid() {
  const cats = featuredCategories.map(getCategory).filter((c): c is Category => Boolean(c));
  return (
    <section className="container-x pt-14 md:pt-20">
      <SectionHeader title="Shop by category" href="/shop" linkLabel="Shop all" />
      <ul data-reveal-stagger className="rail -mx-4 auto-cols-[42%] scroll-px-4 gap-3 px-4 md:scroll-px-0 sm:auto-cols-[30%] md:mx-0 md:grid md:grid-flow-row md:grid-cols-4 xl:grid-cols-7 md:gap-x-4 md:gap-y-8 md:overflow-visible md:px-0">
        {cats.map((cat) => (
          <li key={cat.slug}>
            <Link href={`/shop/${cat.department}/${cat.slug}`} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden bg-placeholder">
                <SmartImage
                  src={existing(cat.image)}
                  alt={cat.label}
                  label={cat.label}
                  sizes="(min-width: 1280px) 14vw, (min-width: 768px) 24vw, 42vw"
                  className="transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-3 text-[14px] font-medium md:text-[15px]">
                <span className="link-underline pb-0.5">{cat.label}</span>
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
