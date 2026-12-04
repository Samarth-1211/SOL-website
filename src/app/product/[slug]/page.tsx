import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { MannequinViewer } from "@/components/product/MannequinViewer";
import { BuyBox } from "@/components/product/BuyBox";
import { ProductRailSection } from "@/components/home/ProductSections";
import { PlusIcon } from "@/components/icons/UiIcons";
import { departments, getCategory, getProduct, products } from "@/data/catalog";
import { withImages } from "@/lib/images";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  return product ? { title: product.name, description: product.description } : {};
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const raw = getProduct(slug);
  if (!raw) notFound();
  const product = withImages(raw);

  const cat = getCategory(product.category);
  const dept = departments.find((d) => d.id === cat?.department);
  const crumbs = [
    { label: "Home", href: "/" },
    ...(dept ? [{ label: dept.label, href: `/shop/${dept.id}` }] : []),
    ...(cat && dept ? [{ label: cat.label, href: `/shop/${dept.id}/${cat.slug}` }] : []),
    { label: product.name, href: `/product/${product.slug}` },
  ];

  // Same category first, then the rest of the department, then bestsellers.
  // Clothing and footwear end with two caps to finish the look (picked per
  // product, so different pages suggest different caps).
  const caps = products.filter((p) => p.category === "caps" && p.slug !== slug);
  const capPicks =
    product.category === "caps" || !caps.length
      ? []
      : [0, 1].map((k) => caps[([...slug].reduce((n, ch) => n + ch.charCodeAt(0), 0) + k) % caps.length]).filter((p, i, a) => a.indexOf(p) === i);
  const related = [
    ...[
      ...products.filter((p) => p.slug !== slug && p.category === product.category),
      ...products.filter((p) => p.slug !== slug && p.category !== product.category && getCategory(p.category)?.department === dept?.id),
      ...products.filter((p) => p.bestseller && getCategory(p.category)?.department !== dept?.id),
    ]
      .filter((p) => !capPicks.includes(p))
      .slice(0, 8 - capPicks.length),
    ...capPicks,
  ].map(withImages);

  const sections = [
    {
      title: "Description & fit",
      body: (
        <>
          <p>{product.description}</p>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            {product.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </>
      ),
    },
    {
      title: "Ordering",
      body: <p>Add to bag and send your order on WhatsApp — we&rsquo;ll confirm availability, delivery and payment with you directly before anything is placed.</p>,
    },
  ];

  return (
    <main>
      <div className="container-x md:pt-6">
        <div className="hidden md:block">
          <Breadcrumbs crumbs={crumbs} />
        </div>

        <div className="mt-0 grid gap-8 md:mt-6 md:grid-cols-[1fr_minmax(340px,420px)] md:gap-10 xl:gap-16">
          <MannequinViewer images={product.images} name={product.name} />

          <div className="md:sticky md:top-[88px] md:self-start">
            <BuyBox product={product} />

            <div className="mt-8 border-t border-line">
              {sections.map((s, i) => (
                <details key={s.title} open={i === 0} className="group border-b border-line">
                  <summary className="flex h-14 cursor-pointer list-none items-center justify-between text-[14px] font-semibold [&::-webkit-details-marker]:hidden">
                    {s.title}
                    <PlusIcon className="size-4 transition-transform duration-200 group-open:rotate-45" />
                  </summary>
                  <div className="pb-5 text-[14px] leading-relaxed text-ink/75">{s.body}</div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && <ProductRailSection title="You may also like" href={dept ? `/shop/${dept.id}` : "/shop"} products={related} />}
    </main>
  );
}
