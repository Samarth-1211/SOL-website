import { ArrowUpRightIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/icons/UiIcons";
import { site, whatsappLink } from "@/data/site";

/**
 * "Visit the store" — the Indore store on a live Google map.
 *
 * The map wipes up into view as it scrolls in, sits in quiet greyscale to
 * match the site, and warms into full colour when you hover or touch it.
 * A pulsing pin card names the store; directions open Google Maps.
 */
export function VisitStore() {
  const { store, phone } = site;
  return (
    <section id="visit-store" aria-labelledby="visit-store-title" className="container-x scroll-mt-24 pt-16 md:pt-28">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-stretch lg:gap-14">
        <div className="flex flex-col justify-center">
          <p data-reveal className="eyebrow text-muted">
            Visit the store
          </p>
          <h2
            id="visit-store-title"
            data-reveal-text
            className="mt-3 text-[30px] leading-[1.08] font-semibold tracking-[-0.025em] md:text-[44px]"
          >
            Come in. We’ll style you in person.
          </h2>
          <p data-reveal className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
            Try the season’s pieces, get your size right and let our stylists put a complete look together with you —
            in the store, in Indore.
          </p>

          <ul data-reveal-stagger className="mt-8 divide-y divide-line border-y border-line">
            <li className="flex gap-4 py-5">
              <PinIcon className="mt-0.5 size-5 shrink-0" />
              <address className="text-[15px] leading-relaxed not-italic">
                <span className="font-semibold">{store.title}</span>
                {store.lines.map((l) => (
                  <span key={l} className="block text-ink/70">
                    {l}
                  </span>
                ))}
              </address>
            </li>
            <li>
              <a href={`tel:${phone.tel}`} className="group flex items-center gap-4 py-5">
                <PhoneIcon className="size-5 shrink-0" />
                <span className="flex-1">
                  <span className="block text-[12px] text-muted">Call the store</span>
                  <span className="text-[17px] font-semibold tracking-[-0.01em] tabular-nums">{phone.display}</span>
                </span>
                <ArrowUpRightIcon className="size-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </li>
          </ul>

          <div data-reveal className="mt-8 flex flex-wrap gap-3">
            <a
              href={store.directions}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center gap-2 bg-ink px-7 text-[13px] font-semibold tracking-[0.06em] text-white uppercase transition-colors hover:bg-black/80"
            >
              Get directions <ArrowUpRightIcon className="size-4" />
            </a>
            <a
              href={whatsappLink("Hi S.O.L! I'd like to visit the store.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center gap-2 border border-ink px-6 text-[13px] font-semibold tracking-[0.06em] uppercase transition-colors hover:bg-ink hover:text-white"
            >
              <WhatsAppIcon className="size-[18px]" /> WhatsApp us
            </a>
          </div>
        </div>

        <div data-reveal-image className="store-map relative aspect-[4/5] overflow-hidden bg-placeholder sm:aspect-[4/3] lg:aspect-auto lg:min-h-[560px]">
          <div className="absolute inset-0">
            <iframe
              title={`Map — ${store.title}`}
              src={store.mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="absolute inset-0 size-full border-0"
            />
          </div>

          {/* Pin card */}
          <div className="store-pin pointer-events-none absolute top-4 right-4 flex items-center gap-3 bg-white px-4 py-3 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)]">
            <span className="relative flex size-3">
              <span className="absolute inset-0 animate-ping rounded-full bg-ink/40" />
              <span className="relative size-3 rounded-full bg-ink" />
            </span>
            <span>
              <span className="block text-[13px] font-semibold">S.O.L Store</span>
              <span className="block text-[11px] text-muted">Vishwakarma Nagar, Indore</span>
            </span>
          </div>

          <a
            href={store.directions}
            target="_blank"
            rel="noreferrer"
            className="absolute right-4 bottom-4 inline-flex h-10 items-center gap-2 bg-ink px-4 text-[11px] font-semibold tracking-[0.12em] text-white uppercase transition-transform duration-300 hover:-translate-y-0.5"
          >
            Open in Maps <ArrowUpRightIcon className="size-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
