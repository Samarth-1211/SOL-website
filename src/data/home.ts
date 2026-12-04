/**
 * Home-page content. Plain data so the admin panel can edit copy and
 * swap images without touching components.
 */

export const announcements = [
  "S.O.L — your styling partner",
  "New season — shop New In",
  "Order on WhatsApp — we'll help you style it",
];

export const hero = {
  kicker: "S.O.L — Your styling partner",
  /** Read as "Styled for" + the active look's `moment`. */
  lead: "Styled for",
  /** Screen-reader / SEO headline (the visual one rotates). */
  title: "S.O.L — your styling partner. Premium menswear, styled for the life you lead.",
  body: "More than a clothing store — we're your styling partner. Premium pieces, put together into complete looks for every part of your day, so dressing well becomes the easiest part of living well.",
  primary: { label: "Shop New In", href: "/shop/new-in" },
  secondary: { label: "Explore the looks", href: "/ramp" },
};

/**
 * Hero carousel — one lifestyle moment per image. Images live in
 * /public/images/hero/; a look whose image file isn't there yet is skipped,
 * so dropping the file in is all it takes to add it.
 *
 * Each look has a 16:9 `image` and a 9:16 `mobileImage` shown on phones.
 * `focus` = horizontal focal point (0–1) used when the image is cropped.
 * Each piece links a garment in the photo to its product; `x`/`y` (0–100,
 * % of the full image) place a "shop this" hotspot on it — omit to list the
 * piece without a hotspot.
 */
export type HeroLook = {
  image: string;
  /** Portrait 9:16 version for phones (optional — falls back to `image`). */
  mobileImage?: string;
  alt: string;
  moment: string;
  title: string;
  note: string;
  focus: number;
  pieces: { slug: string; x?: number; y?: number }[];
};

export const heroLooks: HeroLook[] = [
  {
    image: "/images/hero/sol-hero-01-staircase.png",
    mobileImage: "/images/hero/sol-hero-01-staircase-mobile.png",
    alt: "Three mannequins on a sunlit travertine staircase wearing a brown cable-knit polo, a cream camp-collar shirt with black wide-leg trousers, and sage joggers",
    moment: "the slow morning.",
    title: "The Slow Morning",
    note: "Soft knits, an easy camp collar and trousers with room to breathe.",
    focus: 0.53,
    pieces: [
      { slug: "crest-camp-collar-shirt-cream", x: 52.6, y: 24.5 },
      { slug: "wide-leg-trousers-black", x: 54.4, y: 61 },
      { slug: "cable-knit-polo-sweater-brown", x: 27.5, y: 41 },
      { slug: "relaxed-joggers-sage", x: 75, y: 57 },
    ],
  },
  {
    image: "/images/hero/sol-hero-02-monoliths.png",
    mobileImage: "/images/hero/sol-hero-02-monoliths-mobile.png",
    alt: "Three mannequins on travertine blocks wearing a leaf-print shirt, a cream waffle-knit sweatshirt, and a black half-zip with mustard drawstring trousers",
    moment: "the long weekend.",
    title: "The Long Weekend",
    note: "Prints, waffle knits and a half-zip made for doing very little.",
    focus: 0.55,
    pieces: [
      { slug: "leaf-print-shirt-ivory", x: 43, y: 17 },
      { slug: "waffle-knit-sweatshirt-cream", x: 33.5, y: 63 },
      { slug: "half-zip-pullover-black", x: 64, y: 56 },
      { slug: "drawstring-trousers-mustard", x: 80, y: 57 },
    ],
  },
  {
    image: "/images/hero/sol-hero-03-archway.png",
    mobileImage: "/images/hero/sol-hero-03-archway-mobile.png",
    alt: "Three mannequins by a sunlit archway wearing a brown camp-collar shirt, a stone pocket shirt, and a mocha half-zip with forest-green joggers",
    moment: "the long lunch.",
    title: "The Long Lunch",
    note: "Camp collars, a soft half-zip and joggers that pass for trousers.",
    focus: 0.5,
    pieces: [
      { slug: "crest-camp-collar-shirt-brown", x: 30.5, y: 33 },
      { slug: "cotton-pocket-shirt-stone", x: 47.5, y: 56 },
      { slug: "half-zip-pullover-mocha", x: 79.5, y: 40 },
      { slug: "relaxed-joggers-forest-green", x: 70.5, y: 68 },
    ],
  },
  {
    image: "/images/hero/sol-hero-04-loft.png",
    mobileImage: "/images/hero/sol-hero-04-loft-mobile.png",
    alt: "Mannequins in a sunlit white loft wearing a peach linen shirt, a white open-collar shirt, a brown sweatshirt and slate wide-leg trousers",
    moment: "the easy Sunday.",
    title: "The Easy Sunday",
    note: "Linen, crisp cotton and wide-leg trousers for a day with no plans.",
    focus: 0.5,
    pieces: [
      { slug: "relaxed-linen-shirt-peach" },
      { slug: "open-collar-shirt-white" },
      { slug: "baroque-print-sweatshirt-brown" },
      { slug: "wide-leg-trousers-slate" },
    ],
  },
  {
    image: "/images/hero/sol-hero-05-corridor.png",
    mobileImage: "/images/hero/sol-hero-05-corridor-mobile.png",
    alt: "Three mannequins walking down a sunlit gallery wearing an olive half-zip, a rust overshirt and a yellow linen-blend shirt with charcoal trousers",
    moment: "the city break.",
    title: "The City Break",
    note: "Layers that travel well — from the first flight to the last dinner.",
    focus: 0.5,
    pieces: [
      { slug: "half-zip-pullover-olive" },
      { slug: "classic-cotton-shirt-rust" },
      { slug: "linen-blend-shirt-yellow" },
      { slug: "wide-leg-trousers-charcoal" },
    ],
  },
];

/** Brand statement under the hero. */
export const brandStory = {
  kicker: "Soul of Lifestyle",
  statement:
    "We don't just sell clothes. We style the way you live — premium menswear, edited into complete looks, so you're dressed for every part of your day.",
  pillars: [
    {
      title: "Your styling partner",
      body: "Every piece is chosen to work with the rest. Shop a complete look, or talk to a stylist and we'll put one together with you.",
    },
    {
      title: "Premium, by default",
      body: "Considered fabrics, clean finishing and fits that hold their shape — made to be worn on repeat, not replaced.",
    },
    {
      title: "Built around your life",
      body: "From the slow morning to the late dinner — clothes that move through your whole day as easily as you do.",
    },
  ],
  cta: { label: "Discover the looks", href: "/ramp" },
};

/** Home "Shop by category" index — slugs from catalog.categories, in this order. */
export const featuredCategories = ["shirts", "jeans", "pullovers", "sweatshirts", "trousers", "joggers", "t-shirts", "hoodies", "sneakers", "caps"];

export const categoryCopy = {
  kicker: "The Wardrobe",
  title: "Shop by category",
  body: "Every piece is chosen to work with the rest — start with one, and we'll help you build the look around it.",
  cta: { label: "Shop all clothing", href: "/shop/clothing" },
};

/** Two large side-by-side editorial tiles. */
export const editorials = [
  {
    kicker: "The Edit",
    title: "Smart, not stiff",
    body: "Half-zips and polo-collar knits — one layer from the office to dinner.",
    cta: { label: "Shop knits", href: "/shop/clothing/pullovers" },
    image: "/images/products/half-zip-pullover-olive-1.jpg",
  },
  {
    kicker: "Graphics",
    title: "Say it loud",
    body: "Baroque prints, bold script and washed graphics on heavyweight fleece.",
    cta: { label: "Shop sweatshirts", href: "/shop/clothing/sweatshirts" },
    image: "/images/products/baroque-print-sweatshirt-black-1.jpg",
  },
];

/**
 * Home "Sneaker Edit" — a dark footwear showcase. Hover a pair in the list
 * (desktop) to bring it onto the stage; it also cycles on its own while in
 * view. Phones get a swipeable rail. `pairs` = slugs from catalog.products,
 * in display order; leave it empty to show every sneaker.
 */
export const footwearEdit = {
  kicker: "Footwear · The Sneaker Edit",
  title: "Finish the look from the ground up.",
  body: "Knit runners, court lows, chunky soles and terrace classics — picked to go with everything in your wardrobe, and comfortable from the first step.",
  cta: { label: "Shop all sneakers", href: "/shop/footwear/sneakers" },
  /** Words in the big scrolling band behind the section. */
  marquee: ["Sneakers", "Knit runners", "Court lows", "Chunky soles", "Terrace classics", "Retro runners"],
  perks: ["Sizes UK 6–11", "True to size", "Order on WhatsApp"],
  pairs: [
    "classic-leather-low-white",
    "knit-runner-black",
    "wave-panel-low-sea-green",
    "chunky-runner-grey-black",
    "terrace-trainer-white-black",
    "retro-runner-silver",
    "strap-court-low-cloud-grey",
  ],
};

/** Home "Cap Edit" rail, right after the sneakers. `caps` = slugs in display order; empty = every cap. */
export const capEdit = {
  title: "The Cap Edit",
  subtitle: "Washed, two-tone and embroidered — top off the look",
  href: "/shop/accessories/caps",
  caps: [] as string[],
};

export const services = [
  { title: "Premium quality", body: "Considered fabrics and clean finishing" },
  { title: "Order on WhatsApp", body: "Send your bag — we confirm the details with you" },
  { title: "Styling help", body: "Talk to a stylist on WhatsApp" },
  { title: "Visit the store", body: "Try everything on in person" },
];

/** The Ramp (/ramp) — looks in walking order. Slugs from catalog.products. */
export const rampLooks = [
  "flame-print-shirt-black",
  "half-zip-pullover-olive",
  "baroque-print-sweatshirt-red",
  "side-stripe-track-pants-olive-gold",
  "relaxed-wide-leg-jeans-mid-blue",
  "chain-graphic-hoodie-black",
  "crest-camp-collar-shirt-cream",
  "paris-graffiti-sleeveless-tee-washed-green",
  "cargo-jeans-smoke-brown",
  "tropical-print-resort-shirt-red",
];

/** Home teaser for The Ramp. */
export const rampTeaser = {
  kicker: "The Ramp · 3D lookbook",
  title: "Walk the ramp",
  body: "This season's looks, coming down the runway. Turn them, pause them, and shop every piece the moment it catches your eye.",
  cta: { label: "Enter the ramp", href: "/ramp" },
  /**
   * Background media. A file that isn't in /public yet is skipped, so the
   * video takes over as soon as it's dropped in; until then the photo shows.
   * Prompts for both: ASSETS/ramp/PROMPTS.md.
   */
  video: { desktop: "/video/ramp-teaser.mp4", mobile: "/video/ramp-teaser-mobile.mp4" },
  image: { desktop: "/images/ramp/ramp-teaser.jpg", mobile: "/images/ramp/ramp-teaser-mobile.jpg" },
  alt: "Four mannequins walking toward the camera down a sunlit travertine gallery: a black flame-print shirt with mid-blue wide-leg jeans, an olive half-zip with olive-gold track pants, a white shirt with charcoal trousers, and a cream polo with stone trousers",
  /** "On the ramp" strip — the pieces worn in the photo (slugs from catalog.products). */
  pieces: [
    "flame-print-shirt-black",
    "relaxed-wide-leg-jeans-mid-blue",
    "half-zip-pullover-olive",
    "side-stripe-track-pants-olive-gold",
  ],
};
