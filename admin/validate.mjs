/**
 * Checks a store.json object before it is saved or published. Shared by the
 * local admin server (admin/server.mjs), the browser (admin/app.js, hosted
 * mode) and the hosted admin route on Cloudflare (src/lib/admin/github.ts),
 * so every path applies the same rules. Throws an Error with a readable message.
 */
export function validateStore(store) {
  if (!store || !Array.isArray(store.categories) || !Array.isArray(store.products) || !Array.isArray(store.palette)) {
    throw new Error("Store must have palette, categories and products.");
  }
  const sections = new Set();
  for (const c of store.categories) {
    if (!c.slug || !/^[a-z0-9-]+$/.test(c.slug)) throw new Error(`Bad section id "${c.slug}".`);
    if (sections.has(c.slug)) throw new Error(`Duplicate section "${c.slug}".`);
    if (!["clothing", "footwear", "accessories"].includes(c.department)) throw new Error(`Bad department for "${c.label}".`);
    if (!(c.price >= 0)) throw new Error(`Section "${c.label}" needs a price.`);
    sections.add(c.slug);
  }
  const slugs = new Set();
  for (const p of store.products) {
    if (!p.slug || !/^[a-z0-9-]+$/.test(p.slug)) throw new Error(`Bad product id "${p.slug}".`);
    if (slugs.has(p.slug)) throw new Error(`Two products share the id "${p.slug}".`);
    if (!p.name?.trim()) throw new Error(`Product "${p.slug}" needs a name.`);
    if (!sections.has(p.category)) throw new Error(`"${p.name}" is in a section that doesn't exist.`);
    if (p.price != null && !(p.price >= 0)) throw new Error(`"${p.name}" has an invalid price.`);
    if (!Array.isArray(p.images) || p.images.some((i) => typeof i !== "string" || !i.startsWith("/images/"))) {
      throw new Error(`"${p.name}" has an invalid image list.`);
    }
    slugs.add(p.slug);
  }
}
