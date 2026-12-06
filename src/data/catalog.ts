/**
 * The store catalogue. All editable content — sections, products, colours,
 * prices, images — lives in store.json, which the local admin portal
 * (`npm run admin`, see admin/README.md) reads and writes. This file only
 * shapes that data for the site and applies each section's defaults.
 *
 * Images are paths under /public. A missing file is fine — the UI shows a
 * neutral placeholder until it exists.
 */
import store from "./store.json";

/* ------------------------------------------------------------------ */
/*  Commerce basics                                                    */
/* ------------------------------------------------------------------ */
export const CURRENCY = { code: "INR", locale: "en-IN" } as const;

export const formatPrice = (amount: number) =>
  new Intl.NumberFormat(CURRENCY.locale, {
    style: "currency",
    currency: CURRENCY.code,
    maximumFractionDigits: 0,
  }).format(amount);


/* ------------------------------------------------------------------ */
/*  Departments & categories                                           */
/* ------------------------------------------------------------------ */
export type DepartmentId = "clothing" | "footwear" | "accessories";

export type Category = {
  slug: string;
  label: string;
  department: DepartmentId;
  /** Tile image on the home page "Shop by category" grid. */
  image: string;
};

const allDepartments: { id: DepartmentId; label: string }[] = [
  { id: "clothing", label: "Clothing" },
  { id: "footwear", label: "Footwear" },
  { id: "accessories", label: "Accessories" },
];

/* ------------------------------------------------------------------ */
/*  store.json shape (written by the admin portal)                     */
/* ------------------------------------------------------------------ */
export type StoreCategory = {
  slug: string;
  label: string;
  department: DepartmentId;
  /** Defaults for products in this section (each product may override). */
  price: number;
  sizes: string[];
  description: string;
  details: string[];
  /** Product whose front photo is the section tile… */
  cover?: string;
  /** …or a dedicated tile image. */
  image?: string;
  /** Folder names the bulk uploader maps to this section (e.g. "Lowers"). */
  aliases?: string[];
};

export type StoreProduct = {
  slug: string;
  name: string;
  category: string;
  price?: number;
  /** Percent off the price (e.g. 20). The site shows the reduced price with the full one struck through. */
  discount?: number;
  colours: Colour[];
  sizes?: string[];
  description?: string;
  details?: string[];
  isNew?: boolean;
  bestseller?: boolean;
  /** Drafts stay in the portal but are hidden from the site. */
  draft?: boolean;
  images: string[];
  /** Where the photos came from, e.g. "Shirts/12" — used to spot re-uploads. */
  source?: string;
  model?: string;
};

export type Store = { palette: Colour[]; categories: StoreCategory[]; products: StoreProduct[] };

const data = store as Store;

const firstImage = (slug?: string) => data.products.find((p) => p.slug === slug)?.images[0];

/**
 * Only sections with at least one live (non-draft) product appear on the
 * site — menus, chips, footer, listing pages. An empty section (e.g. no
 * loafers yet) disappears on its own and comes back once a product is
 * published into it; a department with no live sections disappears too.
 * Products without photos are kept as drafts in the portal.
 */
const liveSections = new Set(data.products.filter((p) => !p.draft).map((p) => p.category));

export const categories: Category[] = data.categories.filter((c) => liveSections.has(c.slug)).map((c) => ({
  slug: c.slug,
  label: c.label,
  department: c.department,
  image: firstImage(c.cover) ?? c.image ?? `/images/categories/${c.slug}.jpg`,
}));

export const departments = allDepartments.filter((d) => categories.some((c) => c.department === d.id));

/* ------------------------------------------------------------------ */
/*  Products                                                           */
/* ------------------------------------------------------------------ */
export type Colour = { name: string; hex: string };

export type Product = {
  slug: string;
  name: string;
  category: string;
  /** What the shopper pays — already reduced when the product is on sale. */
  price: number;
  /** Full price before the sale, when there is one. */
  compareAt?: number;
  /** Sale percent, when on sale. */
  discount?: number;
  colours: Colour[];
  sizes: string[];
  isNew?: boolean;
  bestseller?: boolean;
  description: string;
  details: string[];
  /** [main, hover/second, ...more] — paths under /public. */
  images: string[];
  /**
   * Optional 3D model for The Ramp, e.g. "/models/oxford-shirt.glb"
   * (glTF binary, garment on a mannequin, ~2–5 MB, Draco not required).
   * When missing, the ramp shows the main product photo as a panel.
   */
  model?: string;
};

/** Reduced price, rounded to the nearest rupee (₹1,149 at 20% off → ₹919). */
export const salePrice = (full: number, percent: number) => Math.round((full * (100 - percent)) / 100);

export const products: Product[] = data.products
  .filter((p) => !p.draft)
  .flatMap((p): Product[] => {
    const cat = data.categories.find((c) => c.slug === p.category);
    if (!cat) return [];
    const full = p.price ?? cat.price;
    const off = p.discount && p.discount > 0 && p.discount < 100 ? p.discount : 0;
    return [
      {
        slug: p.slug,
        name: p.name,
        category: p.category,
        price: off ? salePrice(full, off) : full,
        ...(off ? { compareAt: full, discount: off } : {}),
        colours: p.colours,
        sizes: p.sizes?.length ? p.sizes : cat.sizes,
        isNew: p.isNew,
        bestseller: p.bestseller,
        description: p.description || cat.description,
        details: p.details?.length ? p.details : cat.details,
        images: p.images,
        model: p.model,
      },
    ];
  });

/* ------------------------------------------------------------------ */
/*  Lookups                                                            */
/* ------------------------------------------------------------------ */
export const getCategory = (slug: string) => categories.find((cat) => cat.slug === slug);
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const categoriesIn = (dept: DepartmentId) => categories.filter((cat) => cat.department === dept);

export const departmentOf = (product: Product) => getCategory(product.category)?.department;

/** Round-robin by category, so a short list shows the whole range, not ten shirts. */
function mixCategories(list: Product[]) {
  const groups = new Map<string, Product[]>();
  for (const p of list) groups.set(p.category, [...(groups.get(p.category) ?? []), p]);
  const queues = [...groups.values()];
  const out: Product[] = [];
  while (out.length < list.length) for (const q of queues) if (q.length) out.push(q.shift()!);
  return out;
}

export const newIn = () => mixCategories(products.filter((p) => p.isNew));
export const bestsellers = () => mixCategories(products.filter((p) => p.bestseller));

export const productHref = (p: Pick<Product, "slug">) => `/product/${p.slug}`;
