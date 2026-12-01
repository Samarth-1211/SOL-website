import type { CategoryIconName } from "@/components/icons/CategoryIcons";

export type NavLink = { label: string; href: string };

export const primaryNav: NavLink[] = [
  { label: "New In", href: "/shop/new-in" },
  { label: "Clothing", href: "/shop/clothing" },
  { label: "Footwear", href: "/shop/footwear" },
  { label: "Accessories", href: "/shop/accessories" },
  { label: "Collections", href: "/collections" },
];

/** Inline category links under the headline in the stacked (mobile) layout. */
export const heroQuickLinks: NavLink[] = [
  { label: "Shirts", href: "/shop/clothing/shirts" },
  { label: "Polos", href: "/shop/clothing/polos" },
  { label: "T-Shirts", href: "/shop/clothing/t-shirts" },
  { label: "Jeans & More", href: "/shop/clothing" },
];

/**
 * Rotating italic line in the stacked hero. Each slide also nudges the
 * "camera" toward a different part of the showroom (scale / x% / y%).
 */
export const heroSlides = [
  { line: "It’s a Statement.", cam: { scale: 1, xPercent: 0, yPercent: 0 } },
  { line: "Your Styling Partner.", cam: { scale: 1.09, xPercent: 2.5, yPercent: -2.5 } },
  { line: "Worn With Intent.", cam: { scale: 1.11, xPercent: -3.5, yPercent: -1.5 } },
] as const;

export type HeroCategory = {
  label: string;
  href: string;
  icon: CategoryIconName;
};

export const heroCategories: HeroCategory[] = [
  { label: "Shirts", href: "/shop/clothing/shirts", icon: "shirt" },
  { label: "Polos", href: "/shop/clothing/polos", icon: "polo" },
  { label: "Jeans", href: "/shop/clothing/jeans", icon: "jeans" },
  { label: "Hoodies", href: "/shop/clothing/hoodies", icon: "hoodie" },
  { label: "Sweaters", href: "/shop/clothing/sweaters", icon: "sweater" },
  { label: "Footwear", href: "/shop/footwear", icon: "sneaker" },
  { label: "Accessories", href: "/shop/accessories", icon: "belt" },
];

/* ------------------------------------------------------------------ */
/*  Search taxonomy — the hero search bar and the search overlay.      */
/* ------------------------------------------------------------------ */
export type SearchDepartment = {
  id: string;
  label: string;
  /** Sub-categories shown as quick filters when the department is active. */
  groups: NavLink[];
};

export const searchDepartments: SearchDepartment[] = [
  {
    id: "all",
    label: "All",
    groups: [
      { label: "New In", href: "/shop/new-in" },
      { label: "Shirts", href: "/shop/clothing/shirts" },
      { label: "Knitwear", href: "/shop/clothing/sweaters" },
      { label: "Sneakers", href: "/shop/footwear/sneakers" },
      { label: "Belts", href: "/shop/accessories/belts" },
    ],
  },
  {
    id: "clothing",
    label: "Clothing",
    groups: [
      { label: "Shirts", href: "/shop/clothing/shirts" },
      { label: "Polos", href: "/shop/clothing/polos" },
      { label: "T-Shirts", href: "/shop/clothing/t-shirts" },
      { label: "Hoodies", href: "/shop/clothing/hoodies" },
      { label: "Knitwear", href: "/shop/clothing/sweaters" },
      { label: "Jeans", href: "/shop/clothing/jeans" },
      { label: "Trousers", href: "/shop/clothing/trousers" },
      { label: "Jackets", href: "/shop/clothing/jackets" },
    ],
  },
  {
    id: "footwear",
    label: "Footwear",
    groups: [
      { label: "Sneakers", href: "/shop/footwear/sneakers" },
      { label: "Loafers", href: "/shop/footwear/loafers" },
      { label: "Boots", href: "/shop/footwear/boots" },
      { label: "Slides", href: "/shop/footwear/slides" },
    ],
  },
  {
    id: "accessories",
    label: "Accessories",
    groups: [
      { label: "Belts", href: "/shop/accessories/belts" },
      { label: "Bags", href: "/shop/accessories/bags" },
      { label: "Wallets", href: "/shop/accessories/wallets" },
      { label: "Caps", href: "/shop/accessories/caps" },
      { label: "Eyewear", href: "/shop/accessories/eyewear" },
    ],
  },
  {
    id: "collections",
    label: "Collections",
    groups: [
      { label: "Drop 01", href: "/collections/drop-01" },
      { label: "Essentials", href: "/collections/essentials" },
      { label: "Occasion", href: "/collections/occasion" },
    ],
  },
];
