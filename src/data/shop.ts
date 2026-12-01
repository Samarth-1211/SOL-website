import {
  bestsellers,
  categories,
  categoriesIn,
  departments,
  getCategory,
  newIn,
  products,
  type DepartmentId,
  type Product,
} from "./catalog";

export type Crumb = { label: string; href: string };

export type Listing = {
  title: string;
  intro?: string;
  crumbs: Crumb[];
  products: Product[];
  /** Sub-category chips shown above the grid. */
  chips: { label: string; href: string; active?: boolean }[];
};

const HOME: Crumb = { label: "Home", href: "/" };
const SHOP: Crumb = { label: "Shop", href: "/shop" };

const deptChips = (dept: DepartmentId, activeSlug?: string) => [
  { label: "View all", href: `/shop/${dept}`, active: !activeSlug },
  ...categoriesIn(dept).map((cat) => ({
    label: cat.label,
    href: `/shop/${dept}/${cat.slug}`,
    active: cat.slug === activeSlug,
  })),
];

const topChips = (active?: string) => [
  { label: "All", href: "/shop", active: !active },
  { label: "New In", href: "/shop/new-in", active: active === "new-in" },
  { label: "Bestsellers", href: "/shop/bestsellers", active: active === "bestsellers" },
  ...departments.map((d) => ({ label: d.label, href: `/shop/${d.id}`, active: active === d.id })),
];

/** Resolve a /shop/[[...slug]] URL to what the listing page shows. */
export function resolveListing(slug: string[] = []): Listing | null {
  const [first, second, ...rest] = slug;
  if (rest.length) return null;

  if (!first) {
    return { title: "All products", crumbs: [HOME, SHOP], products, chips: topChips() };
  }
  if (first === "new-in" && !second) {
    return {
      title: "New In",
      intro: "The latest arrivals — added every week.",
      crumbs: [HOME, SHOP, { label: "New In", href: "/shop/new-in" }],
      products: newIn(),
      chips: topChips("new-in"),
    };
  }
  if (first === "bestsellers" && !second) {
    return {
      title: "Bestsellers",
      intro: "The pieces our customers come back for.",
      crumbs: [HOME, SHOP, { label: "Bestsellers", href: "/shop/bestsellers" }],
      products: bestsellers(),
      chips: topChips("bestsellers"),
    };
  }

  const dept = departments.find((d) => d.id === first);
  if (!dept) return null;
  const deptCrumb = { label: dept.label, href: `/shop/${dept.id}` };
  const inDept = (p: Product) => getCategory(p.category)?.department === dept.id;

  if (!second) {
    return {
      title: dept.label,
      crumbs: [HOME, SHOP, deptCrumb],
      products: products.filter(inDept),
      chips: deptChips(dept.id),
    };
  }

  const cat = getCategory(second);
  if (!cat || cat.department !== dept.id) return null;
  return {
    title: cat.label,
    crumbs: [HOME, SHOP, deptCrumb, { label: cat.label, href: `/shop/${dept.id}/${cat.slug}` }],
    products: products.filter((p) => p.category === cat.slug),
    chips: deptChips(dept.id, cat.slug),
  };
}

/** Every listing URL, for static generation. */
export function listingParams(): { slug: string[] }[] {
  return [
    { slug: [] },
    { slug: ["new-in"] },
    { slug: ["bestsellers"] },
    ...departments.map((d) => ({ slug: [d.id] })),
    ...categories.map((cat) => ({ slug: [cat.department, cat.slug] })),
  ];
}

export const categoryHref = (slug: string) => {
  const cat = getCategory(slug);
  return cat ? `/shop/${cat.department}/${cat.slug}` : "/shop";
};
