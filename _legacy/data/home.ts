/**
 * Landing-page content. Plain typed data so the local admin panel can
 * rewrite this file (or a JSON twin of it) without touching components.
 *
 * Product imagery: every product accepts an optional `image`. Until real
 * photography lands, cards render a designed gradient + garment pictogram.
 */
import type { StaticImageData } from "next/image";
import type { CategoryIconName } from "@/components/icons/CategoryIcons";

/* ------------------------------------------------------------------ */
/*  Commerce basics (region / currency is still an open decision)      */
/* ------------------------------------------------------------------ */
export const CURRENCY = { code: "INR", locale: "en-IN" } as const;

export const formatPrice = (amount: number) =>
  new Intl.NumberFormat(CURRENCY.locale, {
    style: "currency",
    currency: CURRENCY.code,
    maximumFractionDigits: 0,
  }).format(amount);

/** Tonal pairs for placeholder product art — greys, stone and bone only. */
export const swatches = {
  smoke: ["#3a3a3d", "#141416"],
  stone: ["#a29a8e", "#6b645a"],
  slate: ["#56565c", "#232327"],
  mist: ["#dcd8d1", "#b3aea5"],
  bone: ["#f1ede6", "#d3ccc0"],
  sand: ["#c7bcab", "#8c8173"],
} as const;
/** Swatches light enough that the pictogram should be dark. */
export const lightSwatches: ReadonlySet<string> = new Set(["mist", "bone"]);
export type Swatch = keyof typeof swatches;

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */
export const hero = {
  eyebrow: "Drop 01 — Now Live",
  lines: ["More", "Than", "Fashion."],
  accent: "your styling partner",
  body: "Considered menswear, footwear and accessories — cut with intent, made to be lived in.",
  primary: { label: "Shop the Drop", href: "/shop/new-in" },
  secondary: { label: "Find Your Style", href: "/stylist" },
  ticker: ["Drop 01 — Now Live", "Personal Styling", "Worn With Intent", "Members Shop First"],
};

/* ------------------------------------------------------------------ */
/*  Manifesto                                                          */
/* ------------------------------------------------------------------ */
export const manifesto = {
  kicker: "The S.O.L Code",
  /** `*word*` renders with the gradient + a sticker badge. */
  text: "We don't dress you for the life you have. We dress you for the *one you're building* — quiet when it should be, bold when it counts, and *always considered.*",
};

/* ------------------------------------------------------------------ */
/*  The Drop (New In)                                                  */
/* ------------------------------------------------------------------ */
export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  href: string;
  icon: CategoryIconName;
  swatch: Swatch;
  tag?: "New" | "Few Left" | "Members";
  colors: string[];
  image?: StaticImageData;
};

export const drop: Product[] = [
  { id: "p1", name: "Heavyweight Loopback Hoodie", category: "Hoodies", price: 4490, href: "/product/loopback-hoodie", icon: "hoodie", swatch: "smoke", tag: "New", colors: ["#111111", "#8c857a", "#e9e5de"] },
  { id: "p2", name: "Oxford Button-Down Shirt", category: "Shirts", price: 3290, href: "/product/oxford-shirt", icon: "shirt", swatch: "bone", tag: "New", colors: ["#f4f2ee", "#a9b4c2"] },
  { id: "p3", name: "Court Leather Sneaker", category: "Footwear", price: 7990, href: "/product/court-sneaker", icon: "sneaker", swatch: "mist", tag: "Few Left", colors: ["#ffffff", "#111111"] },
  { id: "p4", name: "Relaxed Selvedge Denim", category: "Jeans", price: 3990, href: "/product/selvedge-denim", icon: "jeans", swatch: "slate", colors: ["#1f2a3a", "#111111"] },
  { id: "p5", name: "Merino Knit Polo", category: "Polos", price: 2790, href: "/product/merino-polo", icon: "polo", swatch: "sand", tag: "New", colors: ["#c7bcab", "#2a2a2d"] },
  { id: "p6", name: "Cashmere-Blend Crew", category: "Knitwear", price: 3690, href: "/product/cashmere-crew", icon: "sweater", swatch: "stone", tag: "Members", colors: ["#8c857a", "#111111"] },
  { id: "p7", name: "Full-Grain Leather Belt", category: "Accessories", price: 1890, href: "/product/leather-belt", icon: "belt", swatch: "smoke", colors: ["#111111", "#5a3e2b"] },
  { id: "p8", name: "Brushed Zip Hoodie", category: "Hoodies", price: 4790, href: "/product/zip-hoodie", icon: "hoodie", swatch: "slate", tag: "Few Left", colors: ["#56565c", "#e9e5de"] },
];

/* ------------------------------------------------------------------ */
/*  Kinetic marquee                                                    */
/* ------------------------------------------------------------------ */
export const marqueeRows = [
  ["Soul Of Lifestyle", "Worn With Intent", "Drop 01"],
  ["Considered", "Crafted", "Yours"],
];

/* ------------------------------------------------------------------ */
/*  Shop by category                                                   */
/* ------------------------------------------------------------------ */
export const categories: {
  title: string;
  blurb: string;
  href: string;
  count: string;
  icon: CategoryIconName;
  swatch: Swatch;
  /** Editorial photo for the panel (see the image-prompt list). */
  image?: StaticImageData;
}[] = [
  { title: "Clothing", blurb: "Shirts, knits, denim — the daily uniform, refined.", href: "/shop/clothing", count: "120+ styles", icon: "hoodie", swatch: "smoke" },
  { title: "Footwear", blurb: "Leather sneakers, loafers and boots for the city.", href: "/shop/footwear", count: "40+ pairs", icon: "sneaker", swatch: "slate" },
  { title: "Accessories", blurb: "The finishing details — belts, bags, leather goods.", href: "/shop/accessories", count: "60+ pieces", icon: "belt", swatch: "stone" },
];

/* ------------------------------------------------------------------ */
/*  Campaign chapters (pinned 3D scene)                                */
/* ------------------------------------------------------------------ */
export const chapters = [
  {
    no: "01",
    word: "Move",
    title: "Built for motion.",
    body: "Four-way stretch, dropped shoulders and cuts that don't fight you. From the 7am commute to the 2am afterparty.",
  },
  {
    no: "02",
    word: "Create",
    title: "Made for makers.",
    body: "Pieces designed as a starting point, not a finish line. Layer them, clash them, make them yours.",
  },
  {
    no: "03",
    word: "Own",
    title: "Wear it like you mean it.",
    body: "Heavyweight fabrics, reinforced seams and colour that survives a hundred washes. Bought once, worn forever.",
  },
];

/* ------------------------------------------------------------------ */
/*  Craft / numbers                                                    */
/* ------------------------------------------------------------------ */
export const stats = [
  { value: 420, suffix: "gsm", label: "Heavyweight French terry in every hoodie" },
  { value: 48, suffix: "h", label: "From order to your door, metro cities" },
  { value: 100, suffix: "%", label: "Combed cotton — no scratch, no pilling" },
  { value: 30, suffix: "day", label: "No-drama returns & exchanges" },
];

export const craft = [
  { title: "Double-needle seams", body: "Every stress point stitched twice. Built to take a beating." },
  { title: "Garment-dyed colour", body: "Dyed after sewing for depth that only gets better with wear." },
  { title: "Engineered fits", body: "Drop shoulder, boxy body, tapered leg — patterned on real bodies." },
];

/* ------------------------------------------------------------------ */
/*  Styling partner                                                    */
/* ------------------------------------------------------------------ */
export const vibes = [
  {
    id: "street",
    label: "Street Edge",
    note: "Relaxed volumes, layered with intent.",
    swatch: "smoke" as Swatch,
    fit: [
      { icon: "hoodie" as CategoryIconName, name: "Heavyweight Loopback Hoodie" },
      { icon: "jeans" as CategoryIconName, name: "Relaxed Selvedge Denim" },
      { icon: "sneaker" as CategoryIconName, name: "Court Leather Sneaker" },
    ],
  },
  {
    id: "clean",
    label: "Clean Minimal",
    note: "Sharp lines, quiet colours, zero effort shown.",
    swatch: "mist" as Swatch,
    fit: [
      { icon: "shirt" as CategoryIconName, name: "Oxford Button-Down Shirt" },
      { icon: "jeans" as CategoryIconName, name: "Relaxed Selvedge Denim" },
      { icon: "belt" as CategoryIconName, name: "Full-Grain Leather Belt" },
    ],
  },
  {
    id: "night",
    label: "After Dark",
    note: "Deep tones, rich textures, evening polish.",
    swatch: "stone" as Swatch,
    fit: [
      { icon: "sweater" as CategoryIconName, name: "Cashmere-Blend Crew" },
      { icon: "polo" as CategoryIconName, name: "Merino Knit Polo" },
      { icon: "sneaker" as CategoryIconName, name: "Court Leather Sneaker" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Community — sample handles; replace with the brand's real feed.    */
/* ------------------------------------------------------------------ */
export const community: { handle: string; caption: string; swatch: Swatch; icon: CategoryIconName }[] = [
  { handle: "@sol.studio", caption: "Drop 01 — fitting day", swatch: "smoke", icon: "hoodie" },
  { handle: "@sol.studio", caption: "Court sneaker, worn in", swatch: "slate", icon: "sneaker" },
  { handle: "@sol.studio", caption: "Oxford, styled three ways", swatch: "mist", icon: "shirt" },
  { handle: "@sol.studio", caption: "Merino polo, evening", swatch: "sand", icon: "polo" },
  { handle: "@sol.studio", caption: "Selvedge, broken in", swatch: "stone", icon: "jeans" },
  { handle: "@sol.studio", caption: "Cashmere crew, layered", swatch: "bone", icon: "sweater" },
  { handle: "@sol.studio", caption: "Hardware details", swatch: "stone", icon: "belt" },
  { handle: "@sol.studio", caption: "Zip hoodie, off-duty", swatch: "slate", icon: "hoodie" },
];

export const socialTag = "#WornWithIntent";
