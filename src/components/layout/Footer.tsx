import Link from "next/link";
import { SolMark } from "@/components/brand/SolMark";
import { categoriesIn, departments } from "@/data/catalog";
import { site, whatsappLink } from "@/data/site";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "New In", href: "/shop/new-in" },
      { label: "Bestsellers", href: "/shop/bestsellers" },
      ...departments.map((d) => ({ label: d.label, href: `/shop/${d.id}` })),
    ],
  },
  {
    title: "Popular",
    links: [...categoriesIn("clothing").slice(0, 4), ...categoriesIn("footwear").slice(0, 1), ...categoriesIn("accessories").slice(0, 1)].map((cat) => ({
      label: cat.label,
      href: `/shop/${cat.department}/${cat.slug}`,
    })),
  },
  {
    title: "Help",
    links: [
      { label: "Contact us", href: "/#contact" },
      { label: "Size guide", href: "/help/size-guide" },
      { label: "Track your order", href: "/help/track-order" },
      { label: "FAQs", href: "/help/faq" },
    ],
  },
  {
    title: "About S.O.L",
    links: [
      { label: "Our story", href: "/about" },
      { label: "Styling service", href: "/styling" },
      { label: "Visit the store", href: "/#visit-store" },
      { label: "Careers", href: "/careers" },
    ],
  },
];

const socials = [
  { label: "Instagram", href: site.instagram.url },
  { label: "WhatsApp", href: whatsappLink() },
  { label: "Email", href: `mailto:${site.email}` },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-sand">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_repeat(4,1fr)] lg:gap-8">
        <div className="max-w-xs">
          <SolMark aria-hidden="true" className="h-5 w-auto" />
          <p className="mt-2 text-[11px] font-semibold tracking-[0.3em] text-muted uppercase">Soul of Lifestyle</p>
          <p className="mt-5 text-[14px] leading-relaxed text-muted">
            Considered menswear and footwear — designed to be worn on repeat.
          </p>
          <address className="mt-5 text-[13px] leading-relaxed text-ink/70 not-italic">
            {site.store.lines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
            <a href={`tel:${site.phone.tel}`} className="mt-2 block font-semibold text-ink hover:underline">
              {site.phone.display}
            </a>
          </address>
          <ul className="mt-6 flex gap-5 text-[13px] font-medium">
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="link-underline pb-0.5">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="eyebrow mb-4">{col.title}</h2>
            <ul className="space-y-2.5 text-[14px] text-ink/70">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="link-underline pb-0.5 transition-colors hover:text-ink">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-sand-2">
        <div className="container-x flex flex-col gap-3 py-6 text-[12px] text-muted md:flex-row md:items-center md:justify-between">
          <p>© 2026 S.O.L — Soul of Lifestyle. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li><Link href="/legal/privacy" className="hover:text-ink">Privacy policy</Link></li>
            <li><Link href="/legal/terms" className="hover:text-ink">Terms &amp; conditions</Link></li>
            <li><Link href="/legal/cookies" className="hover:text-ink">Cookies</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
