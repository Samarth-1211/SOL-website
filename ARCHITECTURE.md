# SOL — Soul of Lifestyle · Website Architecture

Luxury menswear e-commerce: streetwear, tailoring, footwear, jackets, accessories.
Goal: an award-calibre site (Awwwards / FWA / CSSDA) that also converts as a store.

---

## 1. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16 (App Router) + React 19 + TypeScript** | SSR/SSG for SEO on every product & category page, streaming, image optimisation, edge-ready. |
| Styling | **Tailwind CSS v4** (tokens in `src/app/globals.css` `@theme`) | One source of truth for colour, type, easing; zero runtime. |
| Motion | **GSAP 3.15** (ScrollTrigger, SplitText, CustomEase) + `@gsap/react` | Timeline control for choreographed intros; scrubbed scroll scenes. |
| Smooth scroll | **Lenis** (driven by GSAP's ticker) | Weighted luxury scroll, perfectly synced with ScrollTrigger. |
| WebGL | **three.js + React Three Fiber + drei** (added in Phase 2, lazy-loaded) | Image-distortion transitions, 3D product viewer, lookbook gallery. |
| Page transitions | Next.js View Transitions + GSAP curtain | Seamless route changes (product → product, grid → PDP). |
| Content & catalogue | **Local admin panel** (separate app, runs on the team's machine) | Products, collections, lookbooks and copy are managed locally; the admin writes typed data + optimised images into this repo, then changes ship by pushing (git → deploy). No hosted CMS. The same panel is also served online at `/admin/<secret>` (password checked on the Worker; Publish commits via the GitHub API) — see `admin/README.md`. |
| Commerce *(open)* | Payments / checkout provider to be chosen (e.g. Stripe or Razorpay) | Needed only for cart → checkout; catalogue data stays repo-owned. |
| State | React context (UI) + server components (data); Zustand only if cart complexity demands it | Keep client JS small. |
| Search | Shopify predictive search → Algolia later if catalogue grows | Instant results overlay. |
| Hosting | Vercel (or any Node host) | Image CDN, ISR, preview deployments. |
| Analytics | GA4 + Vercel Speed Insights | Conversion + Core Web Vitals. |

---

## 2. Design system

**Palette** (sampled from the showroom art direction)

| Token | Hex | Use |
|---|---|---|
| `ink` | `#0b0705` | Page background, deepest shadow |
| `espresso` | `#150e0a` | Section backgrounds, menu |
| `umber` / `cocoa` | `#22170f` / `#3b2a1f` | Cards, borders |
| `cognac` | `#7a4a2a` | Leather accents |
| `cream` | `#f2e7d4` | Primary text, solid CTA |
| `sand` | `#d9c5a4` | Secondary text, icons |
| `gold` / `gold-soft` | `#cf9c61` / `#e7c393` | Accent, hover states, italic display line |
| `amber` | `#ff9d42` | Light / glow only — never for text |

**Typography**
- Display: **Newsreader** (variable, optical size axis) — headings; italic + `text-gilded` gradient for the emotional line.
- Sans: **Manrope** — body, nav, labels. Labels are uppercase with 0.16–0.22em tracking.

**Motion principles**
- One house ease: `luxe` = `cubic-bezier(0.22, 1, 0.36, 1)`; `silk` for in-out.
- Things *reveal* (masked lines rising), they don't bounce. Durations 0.9–1.4s for type, 2–3s for imagery.
- Light is the signature: practicals "switch on", warm dust drifts, a cursor torch warms the scene.
- Every effect has a `prefers-reduced-motion` fallback (content is fully visible, no transforms).

---

## 3. Sitemap

```
/                               Home (landing)
/shop/new-in                    New arrivals
/shop/[category]                clothing | footwear | accessories
/shop/[category]/[sub]          shirts, polos, jeans, hoodies, sweaters, jackets, sneakers, belts…
/product/[handle]               Product detail (PDP)
/collections                    All collections
/collections/[handle]           Collection story + product grid
/lookbook                       Editorial lookbook (WebGL gallery)
/stylist                        "Your Styling Partner" — style quiz → curated outfits
/journal, /journal/[slug]       Editorial / brand stories
/about                          Brand story — Soul of Lifestyle
/stores                         Store locator / showroom booking
/account/*                      Login, orders, wishlist, addresses
/cart                           (drawer overlay; page fallback)
/checkout                       → Shopify hosted checkout
/search                         Search overlay (route fallback)
/legal/*                        Shipping, returns, privacy, terms
```

---

## 4. Home page — section plan

| # | Section | Concept & motion |
|---|---|---|
| 0 | **Preloader** ✅ | "SOL" letters rise, gold progress line, curtain wipes up. Full on first visit per session, quick fade after. |
| 1 | **Hero** ✅ | Showroom photograph, "lights-on" intro (scene fades up from dark, arch/LED bloom flickers on like neon), warm dust motes, cursor torch + parallax, masked headline, magnetic CTAs, category rail. Scrubbed scroll-out. |
| 2 | Manifesto | Large serif statement; words light up from dim → cream as you scroll (scrubbed SplitText). |
| 3 | New In | Horizontal drag/scroll product rail; image hover swaps to on-body shot; quick-add. |
| 4 | Shop by Category | Clothing / Footwear / Accessories — tall cards with WebGL hover distortion. |
| 5 | Featured Collection | Pinned split-screen: story text scrolls, imagery cross-fades with a displacement shader. |
| 6 | Styling Partner | Teaser for `/stylist` — 3-step quiz preview, outfit cards that assemble. |
| 7 | Lookbook strip | Infinite marquee of editorial images, velocity-skewed on scroll. |
| 8 | Craft & Materials | Close-up macro textures (knit, leather, suede) with slow zoom. |
| 9 | Social / Community | UGC grid. |
| 10 | Newsletter + Footer | Oversized "SOL" wordmark, newsletter field, links. |

---

## 5. Folder structure

```
src/
  app/
    layout.tsx               fonts, providers, preloader, header, grain
    globals.css              design tokens (@theme), utilities, hero framing
    page.tsx                 home
    (shop)/shop/…            catalogue routes            [phase 3]
    product/[handle]/        PDP                          [phase 3]
  assets/images/             statically-imported art (blur placeholders, hashing)
  components/
    layout/                  Header, Preloader, Footer, MobileMenu, PageTransition
    providers/               SmoothScroll (Lenis↔GSAP), IntroProvider
    sections/home/           Hero, DustMotes, Manifesto, NewIn, …
    ui/                      LuxeButton, RollText, Logo, ProductCard, Drawer…
    icons/                   UiIcons, CategoryIcons (custom hairline set)
    webgl/                   R3F canvas, shaders, ImagePlane, ProductViewer  [phase 2]
  data/                      static nav / taxonomy
  hooks/                     useMagnetic, useMediaQuery, …
  lib/
    gsap.ts                  plugin registration + house eases
    media.ts                 shared media queries (STACK_MQ ↔ `stack` variant)
    catalog/                 typed loaders for admin-exported data        [phase 3]
  content/                   JSON/MDX written by the local admin panel    [phase 3]
```

---

## 6. WebGL plan

WebGL is used where it adds meaning, not everywhere:

1. **Image transitions** (category cards, collection story): one shared R3F canvas behind the DOM, planes synced to DOM rects; displacement / liquid-reveal shaders on hover and scroll.
2. **Lookbook**: curved infinite gallery with velocity-based bend.
3. **3D product viewer** on PDP for sneakers/bags (GLB models, if the brand can supply them).

Rules: lazy-load the WebGL bundle after first paint, skip on low-power or reduced-motion devices, keep DOM image fallbacks for SEO and accessibility.

---

## 7. Performance & accessibility budget

- LCP < 2.0s on 4G (the hero image is `preload`ed, AVIF/WebP via `next/image`, blur placeholder).
- JS for the first route < 150 KB gzip (WebGL is never in the initial bundle).
- CLS ≈ 0: fixed-ratio media, fonts via `next/font` with size-adjusted fallbacks.
- All motion respects `prefers-reduced-motion`; canvas effects pause off-screen and in background tabs.
- Semantic landmarks, visible focus rings, ≥ 4.5:1 text contrast, keyboard-operable menus/drawers.

---

## 8. Build phases

1. **Foundation + Hero** ✅ — stack, tokens, providers, preloader, header, hero.
2. **Home page** — remaining sections, footer, WebGL layer, page transitions.
3. **Catalogue** — data contract with the local admin panel, category grid with filters, PDP, cart drawer, checkout provider.
4. **Content** — lookbook, journal, collections (all admin-authored); Styling Partner quiz.
5. **Polish & launch** — custom cursor (optional), sound design (optional), SEO/structured data, analytics, Lighthouse ≥ 95, Awwwards submission.

---

## 9. Responsive model

Two layout modes, defined once in `globals.css` and mirrored in `src/lib/media.ts`:

| Mode | Query | Hero |
|---|---|---|
| `wide` | ≥ 1024px **or** landscape | Left editorial column, landscape art framed bottom-right, icon category rail. |
| `stack` | < 1024px **and** portrait | Centred stack (eyebrow, headline, ornament, text links, single CTA), portrait art, tagline slider with dots. |

Art direction uses `<picture>` via `next/image`'s `getImageProps` — each device downloads only its own art. In `stack`, the image frame is sized so the arch always lands just under the copy on any phone shape (see `.hero-media` in `globals.css`).

## 10. Decisions log

- 2026-11-24 — Next.js 16 confirmed. Content managed by a **local admin panel** pushed via git (no hosted CMS).
- 2026-12-09 — Admin also hosted at `/admin/<64-char secret>`: password + GitHub token are Cloudflare secrets, edits kept in the browser until Publish makes one commit to `main`.
- 2026-11-24 — Brand mark: S.O.L wordmark redrawn as SVG (`src/components/brand/SolMark.tsx`) from `ASSETS/SOL_LOGO.jpg`.
- Deferred: higher-resolution / layered hero art (revisit once the site is built).

## 11. Open decisions

- Checkout / payment provider.
- Admin panel ↔ site data contract (schema for products, collections, media).
- Region / currency / languages.
