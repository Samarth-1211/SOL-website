/**
 * Home-page content. Plain data so the admin panel can edit copy and
 * swap images without touching components.
 */

export const announcements = [
  "Free delivery on orders over ₹2,999",
  "Free 30-day returns",
  "New season — shop New In",
];

export const hero = {
  kicker: "New Season",
  title: "Considered menswear for every day",
  body: "Shirts, graphic sweats, knits and track pants — designed to be worn on repeat.",
  primary: { label: "Shop New In", href: "/shop/new-in" },
  secondary: { label: "Shop Clothing", href: "/shop/clothing" },
};

/** Home "Shop by category" tiles — slugs from catalog.categories. */
export const featuredCategories = ["shirts", "sweatshirts", "pullovers", "joggers", "t-shirts", "hoodies", "trousers"];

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

/** Full-width campaign banner. */
export const campaign = {
  kicker: "Footwear",
  title: "Step into the season",
  body: "Leather sneakers, loafers and boots — made to last.",
  cta: { label: "Shop footwear", href: "/shop/footwear" },
  image: { desktop: "/images/banners/footwear-desktop.jpg", mobile: "/images/banners/footwear-mobile.jpg" },
};

export const services = [
  { title: "Free delivery", body: "On all orders over ₹2,999" },
  { title: "30-day returns", body: "Free and easy, no questions asked" },
  { title: "Secure checkout", body: "UPI, cards, net banking & COD" },
  { title: "Styling help", body: "Talk to a stylist on WhatsApp" },
];

/** The Ramp (/ramp) — looks in walking order. Slugs from catalog.products. */
export const rampLooks = [
  "flame-print-shirt-black",
  "half-zip-pullover-olive",
  "baroque-print-sweatshirt-red",
  "side-stripe-track-pants-olive-gold",
  "chain-graphic-hoodie-black",
  "crest-camp-collar-shirt-cream",
  "paris-graffiti-sleeveless-tee-washed-green",
  "tropical-print-resort-shirt-red",
];

/** Home teaser for The Ramp. */
export const rampTeaser = {
  kicker: "New · 3D lookbook",
  title: "Walk the ramp",
  body: "See this season's looks come down the runway — turn, pause and shop each one.",
  cta: { label: "Enter the ramp", href: "/ramp" },
};
