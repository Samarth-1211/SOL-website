/* S.O.L admin portal — plain browser JS, no build step.
   Local:  talks to admin/server.mjs (npm run admin), which writes files on this computer.
   Hosted: served by the site at /admin/<key> (src/app/admin/…/route.ts). Edits are kept as a
           draft in this browser and "Publish" sends them to the live site in one go. */
import { validateStore } from "./validate.mjs";

const HOSTED = window.SOL_ADMIN || null;

/* ------------------------------------------------------------------ */
/*  Basics                                                             */
/* ------------------------------------------------------------------ */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const kebab = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const clone = (o) => JSON.parse(JSON.stringify(o));
const DEPARTMENTS = { clothing: "Clothing", footwear: "Footwear", accessories: "Accessories" };

let toastTimer;
function toast(msg, error = false) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.toggle("error", error);
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), error ? 5000 : 2600);
}

async function api(path, opts = {}) {
  return HOSTED ? hostedApi(path, opts) : localApi(path, opts);
}

async function localApi(path, { method = "GET", json, body, headers = {} } = {}) {
  const res = await fetch(path, {
    method,
    headers: { "X-SOL-Admin": "1", ...(json ? { "Content-Type": "application/json" } : {}), ...headers },
    body: json ? JSON.stringify(json) : body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

const uploadImage = (file, slug) =>
  api(`/api/images?slug=${encodeURIComponent(slug)}`, {
    method: "POST",
    body: file,
    headers: { "Content-Type": file.type || "application/octet-stream" },
  }).then((r) => r.path);

const deleteImages = (paths) => (paths.length ? api("/api/images/delete", { method: "POST", json: { paths } }) : null);

/* ------------------------------------------------------------------ */
/*  Hosted mode — same API as admin/server.mjs, answered in the browser */
/* ------------------------------------------------------------------ */
// Unpublished work lives in localStorage, so closing the tab loses nothing:
//   base     version of store.json on the live branch that the draft started from
//   store    the edited catalogue
//   added    new photos: "/images/products/x.jpg" → { sha, bytes } (already uploaded to GitHub, not yet published)
//   deleted  photos to remove from the repo on publish
//   recent   photos published in the last 30 min (previewed until the rebuild finishes)
const DRAFT_KEY = "sol-admin-draft-v1";
const RECENT_MS = 30 * 60_000;
let live = null; // { store, sha } — what the live site currently has
let liveJSON = "";
let draft = null;

const freshDraft = () => ({ base: live.sha, store: clone(live.store), added: {}, deleted: [], recent: draft?.recent || {} });
const persistDraft = () => {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    toast("Couldn't keep a backup of your edits in this browser — publish soon.", true);
  }
};
const draftChanges = () =>
  (JSON.stringify(draft.store) !== liveJSON ? 1 : 0) + Object.keys(draft.added).length + draft.deleted.length;

async function remote(path, { method = "GET", json, body, headers = {} } = {}) {
  const res = await fetch(HOSTED.api + path, {
    method,
    headers: { "X-SOL-Admin": "1", ...(json ? { "Content-Type": "application/json" } : {}), ...headers },
    body: json ? JSON.stringify(json) : body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

async function hostedLoad() {
  live = await remote("/live");
  liveJSON = JSON.stringify(live.store);
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
  } catch {
    /* corrupt backup — start fresh */
  }
  const now = Date.now();
  const recent = Object.fromEntries(Object.entries(saved?.recent || {}).filter(([, r]) => now - r.at < RECENT_MS));
  if (saved?.base === live.sha) {
    draft = { ...saved, recent };
  } else if (saved && (JSON.stringify(saved.store) !== liveJSON || Object.keys(saved.added || {}).length || saved.deleted?.length)) {
    const keep = confirm(
      "The live site's catalogue has changed since you made the unpublished edits saved in this browser.\n\n" +
        "OK — keep my edits (publishing them will replace those other changes)\nCancel — throw my edits away and load the live catalogue",
    );
    draft = keep ? { ...saved, base: live.sha, recent } : { ...freshDraft(), recent };
  } else {
    draft = { ...freshDraft(), recent };
  }
  persistDraft();
}

/** Resize + convert to JPEG in the browser (max 1600 × 2000, like the local portal). */
async function toJpeg(file) {
  let bmp;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(`“${file.name}” isn't an image this browser can read — use JPG, PNG or WebP.`);
  }
  const scale = Math.min(1, 1600 / bmp.width, 2000 / bmp.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; // transparent PNGs → white, not black
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't convert that photo."))), "image/jpeg", 0.86),
  );
}

async function hostedApi(path, { method = "GET", json, body } = {}) {
  const [route, query = ""] = path.split("?");
  const key = `${method} ${route}`;

  if (key === "GET /api/store") return clone(draft.store);

  if (key === "PUT /api/store") {
    validateStore(json);
    draft.store = clone(json);
    persistDraft();
    return { ok: true };
  }

  if (key === "POST /api/images") {
    const slug = new URLSearchParams(query).get("slug") || "product";
    const jpeg = await toJpeg(body);
    const r = await remote(`/image?slug=${encodeURIComponent(slug)}`, { method: "POST", body: jpeg, headers: { "Content-Type": "image/jpeg" } });
    draft.added[r.path] = { sha: r.sha, bytes: r.bytes };
    persistDraft();
    return { path: r.path };
  }

  if (key === "POST /api/images/delete") {
    let deleted = 0;
    for (const p of json.paths || []) {
      if (draft.added[p]) delete draft.added[p];
      else if (p.startsWith("/images/products/") && !draft.deleted.includes(p)) draft.deleted.push(p);
      else continue;
      deleted++;
    }
    persistDraft();
    return { deleted };
  }

  if (key === "GET /api/images/unused") {
    const { files } = await remote("/images");
    const used = new Set(draft.store.products.flatMap((p) => p.images));
    const all = [...files, ...Object.entries(draft.added).map(([p, a]) => ({ path: p, bytes: a.bytes }))];
    const unused = all.filter((f) => !used.has(f.path) && !draft.deleted.includes(f.path));
    return { unused: unused.map((f) => f.path), bytes: unused.reduce((n, f) => n + f.bytes, 0) };
  }

  if (key === "GET /api/git") return { repo: true, hosted: true, branch: "live site", changes: draftChanges(), remote: "github" };

  if (key === "POST /api/publish") {
    const added = Object.fromEntries(Object.entries(draft.added).map(([p, a]) => [p, a.sha]));
    const r = await remote("/publish", {
      method: "POST",
      json: { store: draft.store, base: draft.base, added, deleted: draft.deleted, message: json?.message },
    });
    const at = Date.now();
    for (const [p, sha] of Object.entries(added)) draft.recent[p] = { sha, at };
    live = { store: clone(draft.store), sha: r.sha };
    liveJSON = JSON.stringify(live.store);
    draft = freshDraft();
    persistDraft();
    return r;
  }

  throw new Error(`Not available in the hosted admin: ${key}`);
}

function discardDraft() {
  if (!confirm("Throw away all unpublished edits and go back to what the live site has?")) return;
  draft = freshDraft();
  persistDraft();
  store = clone(draft.store);
  closeModal();
  render();
  refreshGit();
  toast("Unpublished edits discarded");
}

/** <img> source for a stored photo path — unpublished photos are previewed from GitHub. */
function imgSrc(path) {
  if (!HOSTED || !draft) return path;
  const sha = draft.added[path]?.sha || draft.recent[path]?.sha;
  return sha ? `${HOSTED.api}/blob/${sha}` : path;
}

/* ------------------------------------------------------------------ */
/*  State                                                              */
/* ------------------------------------------------------------------ */
let store = { palette: [], categories: [], products: [] };
const view = { section: "all", q: "", sort: "store" };
const selected = new Set();

const section = (slug) => store.categories.find((c) => c.slug === slug);
const priceOf = (p) => p.price ?? section(p.category)?.price ?? 0;
const singular = (label) => label.split(/\s*[&,]\s*/)[0].replace(/s$/i, "");

/** A product ID not used by any product (or reserved by an import in progress). */
function uniqueSlug(base, reserved = new Set()) {
  const root = kebab(base) || "product";
  const taken = (s) => reserved.has(s) || store.products.some((p) => p.slug === s);
  let slug = root;
  for (let i = 2; taken(slug); i++) slug = `${root}-${i}`;
  return slug;
}

async function load() {
  if (HOSTED) await hostedLoad();
  store = await api("/api/store");
  render();
  refreshGit();
}

async function save(message = "Saved") {
  await api("/api/store", { method: "PUT", json: store });
  if (message) toast(message);
  refreshGit();
}

async function refreshGit() {
  try {
    const g = await api("/api/git");
    const dot = $("#git-dot");
    dot.className = "dot " + (!g.repo ? "" : g.changes ? "changes" : "clean");
    dot.title = !g.repo ? "Not a git repository" : g.changes ? `${g.changes} unpublished change(s)` : "Everything published";
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------------------ */
/*  Sidebar + grid                                                     */
/* ------------------------------------------------------------------ */
function visibleProducts() {
  const q = view.q.trim().toLowerCase();
  let list = store.products.filter((p) => {
    if (view.section === "drafts" && !p.draft) return false;
    if (view.section === "new" && !p.isNew) return false;
    if (view.section === "best" && !p.bestseller) return false;
    if (view.section === "nophoto" && p.images.length) return false;
    if (!["all", "drafts", "new", "best", "nophoto"].includes(view.section) && p.category !== view.section) return false;
    if (!q) return true;
    const hay = `${p.name} ${p.slug} ${p.colours.map((c) => c.name).join(" ")} ${section(p.category)?.label ?? ""}`.toLowerCase();
    return q.split(/\s+/).every((t) => hay.includes(t));
  });
  const by = {
    name: (a, b) => a.name.localeCompare(b.name),
    "price-asc": (a, b) => priceOf(a) - priceOf(b),
    "price-desc": (a, b) => priceOf(b) - priceOf(a),
    photos: (a, b) => Math.min(a.images.length, 2) - Math.min(b.images.length, 2),
  }[view.sort];
  if (by) list = [...list].sort(by);
  return list;
}

function renderSidebar() {
  const count = (fn) => store.products.filter(fn).length;
  const link = (id, label, n) =>
    `<a href="#" data-section="${esc(id)}" class="${view.section === id ? "active" : ""}">${esc(label)} <small>${n}</small></a>`;
  let html = link("all", "All products", store.products.length);
  html += link("new", "New In", count((p) => p.isNew));
  html += link("best", "Bestsellers", count((p) => p.bestseller));
  html += link("drafts", "Drafts (hidden)", count((p) => p.draft));
  html += link("nophoto", "No photos yet", count((p) => !p.images.length));
  for (const [dept, label] of Object.entries(DEPARTMENTS)) {
    const cats = store.categories.filter((c) => c.department === dept);
    if (!cats.length) continue;
    html += `<h3>${label}</h3>`;
    html += cats.map((c) => link(c.slug, c.label, count((p) => p.category === c.slug))).join("");
  }
  $("#sections").innerHTML = html;
  // On phones the sections are a sideways strip — keep the chosen one in view.
  if (matchMedia("(max-width: 900px)").matches) {
    const active = $("#sections a.active");
    const nav = $("#sections");
    if (active) nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
  }
}

function cardHTML(p) {
  const [front, back] = p.images;
  const cat = section(p.category);
  const colour = p.colours[0];
  return `<li class="card ${selected.has(p.slug) ? "selected" : ""}" data-slug="${esc(p.slug)}">
    <label class="check" title="Select"><input type="checkbox" ${selected.has(p.slug) ? "checked" : ""} aria-label="Select ${esc(p.name)}"></label>
    <button class="card-open" type="button">
      <div class="thumb">
        ${front ? `<img class="front" src="${esc(imgSrc(front))}" alt="" loading="lazy">` : `<span class="no-photo">No photo</span>`}
        ${back ? `<img class="back" src="${esc(imgSrc(back))}" alt="" loading="lazy">` : ""}
        <div class="badges">
          ${p.draft ? `<span class="badge draft">Draft</span>` : ""}
          ${p.isNew ? `<span class="badge">New</span>` : ""}
          ${p.bestseller ? `<span class="badge best">Best</span>` : ""}
        </div>
      </div>
      <p class="name">${esc(p.name)}</p>
      <div class="sub">
        ${colour ? `<span class="swatch" style="background:${esc(colour.hex)}" title="${esc(colour.name)}"></span>` : ""}
        <b>${money(priceOf(p))}</b>
        <span class="muted">· ${esc(cat?.label ?? "No section")}</span>
      </div>
    </button>
  </li>`;
}

function render() {
  renderSidebar();
  const list = visibleProducts();
  const titles = { all: "All products", drafts: "Drafts", new: "New In", best: "Bestsellers", nophoto: "No photos yet" };
  $("#view-title").textContent = titles[view.section] ?? section(view.section)?.label ?? "Products";
  const cat = section(view.section);
  $("#view-meta").textContent =
    `${list.length} product${list.length === 1 ? "" : "s"}` +
    (cat ? ` · default price ${money(cat.price)} · sizes ${cat.sizes.join(", ")}` : "");
  $("#grid").innerHTML = list.map(cardHTML).join("");
  $("#grid").classList.toggle("selecting", selected.size > 0);
  $("#empty").hidden = list.length > 0;
  $("#select-all").checked = list.length > 0 && list.every((p) => selected.has(p.slug));
  renderBulkbar();
}

function renderBulkbar() {
  $("#bulkbar").hidden = selected.size === 0;
  $("#bulk-count").textContent = `${selected.size} selected`;
  $("#bulk-section").innerHTML = store.categories.map((c) => `<option value="${esc(c.slug)}">${esc(c.label)}</option>`).join("");
}

/* ------------------------------------------------------------------ */
/*  Bulk actions on selected products                                  */
/* ------------------------------------------------------------------ */
async function bulk(action) {
  const items = store.products.filter((p) => selected.has(p.slug));
  if (action === "clear") {
    selected.clear();
    return render();
  }
  if (!items.length) return;
  if (action === "price") {
    const v = Number($("#bulk-price").value);
    if (!$("#bulk-price").value || !(v >= 0)) return toast("Enter a price first", true);
    items.forEach((p) => (p.price = v));
  } else if (action === "move") {
    const to = $("#bulk-section").value;
    items.forEach((p) => (p.category = to));
  } else if (action === "flag") {
    const f = $("#bulk-flag").value;
    if (!f) return toast("Choose a change first", true);
    const set = {
      "new-on": (p) => (p.isNew = true),
      "new-off": (p) => (p.isNew = false),
      "best-on": (p) => (p.bestseller = true),
      "best-off": (p) => (p.bestseller = false),
      "draft-on": (p) => (p.draft = true),
      "draft-off": (p) => (p.draft = false),
      "price-reset": (p) => delete p.price,
    }[f];
    items.forEach(set);
  } else if (action === "delete") {
    if (!confirm(`Delete ${items.length} product(s) and their photos? This can't be undone.`)) return;
    const photos = items.flatMap((p) => p.images);
    store.products = store.products.filter((p) => !selected.has(p.slug));
    selected.clear();
    await save(`Deleted ${items.length} product(s)`);
    await deleteImages(photos.filter((src) => !store.products.some((p) => p.images.includes(src))));
    return render();
  }
  await save(`Updated ${items.length} product(s)`);
  render();
}

/* ------------------------------------------------------------------ */
/*  Colour detection (average garment colour from the front photo)     */
/* ------------------------------------------------------------------ */
function detectColour(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 60;
      c.height = 75;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, 60, 75);
      // Torso area: below the mannequin's head, inside the shoulders.
      const { data } = ctx.getImageData(20, 30, 20, 26);
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < data.length; i += 4) {
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
        n++;
      }
      const hex = "#" + [r, g, b].map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("");
      resolve({ hex, name: nearestColourName(hex) });
    };
    img.onerror = () => resolve(null);
    img.src = imgSrc(src);
  });
}

function nearestColourName(hex) {
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [r, g, b] = rgb(hex);
  let best = { name: "", d: Infinity };
  for (const c of store.palette) {
    const [r2, g2, b2] = rgb(c.hex);
    const d = (r - r2) ** 2 * 0.3 + (g - g2) ** 2 * 0.59 + (b - b2) ** 2 * 0.11;
    if (d < best.d) best = { name: c.name, d };
  }
  return best.name;
}

/* ------------------------------------------------------------------ */
/*  Product editor (one by one)                                        */
/* ------------------------------------------------------------------ */
let editing = null; // { product, original, isNew, uploaded: [], slugTouched }

function openEditor(slug, preset = {}) {
  const original = slug ? store.products.find((p) => p.slug === slug) : null;
  const defaultSection = section(view.section)?.slug ?? store.categories[0]?.slug;
  const product = original
    ? clone(original)
    : {
        slug: "",
        name: "",
        category: defaultSection,
        colours: [{ name: "", hex: "#141414" }],
        isNew: true,
        bestseller: false,
        draft: false,
        images: [],
        ...preset,
      };
  if (!product.colours.length) product.colours.push({ name: "", hex: "#141414" });
  editing = { product, original, isNew: !original, uploaded: [], slugTouched: Boolean(original) };
  $("#editor-title").textContent = original ? "Edit product" : "New product";
  $("#editor").hidden = false;
  renderEditor();
  setTimeout(() => $("#f-name")?.focus(), 50);
}

function renderEditor() {
  const { product: p, isNew } = editing;
  const cat = section(p.category);
  const colour = p.colours[0];
  const customSizes = Boolean(p.sizes?.length);
  $("#editor-body").innerHTML = `
    <div class="field">
      <span>Photos <small>— first is the front, second the back (turn view). Drag to reorder.</small></span>
      <ul class="photos" id="photos">${photosHTML()}</ul>
      <label class="drop" id="drop">
        <strong>Drop photos here or click to choose</strong>
        <small>JPG, PNG or WebP · resized to max 1600 × 2000 and optimised automatically</small>
        <input type="file" id="f-files" accept="image/*" multiple hidden>
      </label>
    </div>

    <label class="field"><span>Name</span>
      <input type="text" id="f-name" value="${esc(p.name)}" placeholder="e.g. Flame Print Shirt" required></label>

    <div class="grid2">
      <label class="field"><span>Section</span>
        <select id="f-section">${store.categories
          .map((c) => `<option value="${esc(c.slug)}" ${c.slug === p.category ? "selected" : ""}>${esc(DEPARTMENTS[c.department])} › ${esc(c.label)}</option>`)
          .join("")}</select></label>
      <label class="field"><span>Price (₹)</span>
        <input type="number" id="f-price" min="0" step="1" value="${p.price ?? ""}" placeholder="${cat ? cat.price : ""}">
        <small>Blank = section default (${money(cat?.price)})</small></label>
    </div>

    <div class="field">
      <span>Colour</span>
      <div class="row">
        <input type="color" id="f-hex" value="${esc(colour.hex)}" aria-label="Colour swatch">
        <input type="text" id="f-colour" class="grow" value="${esc(colour.name)}" placeholder="e.g. Olive">
        <button type="button" class="btn small" id="f-detect" ${p.images[0] ? "" : "disabled"}>Detect from photo</button>
      </div>
      <div class="swatches">${store.palette
        .map((c) => `<button type="button" title="${esc(c.name)}" data-swatch="${esc(c.hex)}|${esc(c.name)}" style="background:${esc(c.hex)}"></button>`)
        .join("")}</div>
    </div>

    <div class="field">
      <span>Show on site</span>
      <div class="toggles">
        <label class="inline"><input type="checkbox" id="f-new" ${p.isNew ? "checked" : ""}> New In</label>
        <label class="inline"><input type="checkbox" id="f-best" ${p.bestseller ? "checked" : ""}> Bestseller</label>
        <label class="inline"><input type="checkbox" id="f-draft" ${p.draft ? "checked" : ""}> Draft — hide from site</label>
      </div>
    </div>

    <div class="field">
      <span>Sizes</span>
      <label class="inline"><input type="checkbox" id="f-custom-sizes" ${customSizes ? "checked" : ""}> Custom sizes for this product</label>
      ${
        customSizes
          ? `<input type="text" id="f-sizes" value="${esc(p.sizes.join(", "))}" placeholder="S, M, L, XL">`
          : `<div class="chips">${(cat?.sizes ?? []).map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>`
      }
    </div>

    <label class="field"><span>Description</span>
      <textarea id="f-desc" rows="3" placeholder="${esc(cat?.description ?? "")}">${esc(p.description ?? "")}</textarea>
      <small>Blank = section description (shown as placeholder)</small></label>

    <label class="field"><span>Details <small>— one per line</small></span>
      <textarea id="f-details" rows="4" placeholder="${esc((cat?.details ?? []).join("\n"))}">${esc((p.details ?? []).join("\n"))}</textarea></label>

    <div class="grid2">
      <label class="field"><span>Product ID / URL</span>
        <input type="text" id="f-slug" value="${esc(p.slug)}" ${isNew ? "" : "readonly"} placeholder="auto from name + colour">
        <small>${isNew ? "Used in the link: /product/…" : `Link: /product/${esc(p.slug)} (fixed)`}</small></label>
      <label class="field"><span>Source</span>
        <input type="text" id="f-source" value="${esc(p.source ?? "")}" placeholder="e.g. Shirts/12">
        <small>Folder/number it came from (optional)</small></label>
    </div>`;

  $("#editor-foot").innerHTML = `
    <div class="left">
      ${isNew ? "" : `<button class="btn small danger" id="f-delete">Delete</button>
      <button class="btn small" id="f-duplicate" title="Copy into a new product, e.g. another colour">Duplicate</button>`}
    </div>
    <button class="btn" data-close>Cancel</button>
    <button class="btn solid" id="f-save">${isNew ? "Create product" : "Save changes"}</button>`;
  bindEditor();
}

function photosHTML() {
  const labels = ["Front", "Back"];
  return editing.product.images
    .map(
      (src, i) => `<li class="photo" draggable="true" data-i="${i}">
        <div class="thumb"><img src="${esc(imgSrc(src))}" alt=""></div>
        <div class="label">${labels[i] ?? `Photo ${i + 1}`}
          <span><button type="button" data-move="-1" data-i="${i}" title="Move left">◀</button><button type="button" data-move="1" data-i="${i}" title="Move right">▶</button><button type="button" data-remove="${i}" title="Remove">✕</button></span>
        </div></li>`,
    )
    .join("");
}

/** Copy form fields into editing.product (no save). */
function readEditor() {
  const p = editing.product;
  p.name = $("#f-name").value.trim();
  p.category = $("#f-section").value;
  const price = $("#f-price").value.trim();
  if (price === "") delete p.price;
  else p.price = Number(price);
  p.colours = [{ name: $("#f-colour").value.trim(), hex: $("#f-hex").value }];
  p.isNew = $("#f-new").checked;
  p.bestseller = $("#f-best").checked;
  p.draft = $("#f-draft").checked;
  if ($("#f-custom-sizes").checked) {
    const v = $("#f-sizes")?.value ?? "";
    p.sizes = v.split(",").map((s) => s.trim()).filter(Boolean);
  } else delete p.sizes;
  const desc = $("#f-desc").value.trim();
  if (desc) p.description = desc;
  else delete p.description;
  const details = $("#f-details").value.split("\n").map((s) => s.trim()).filter(Boolean);
  if (details.length) p.details = details;
  else delete p.details;
  const source = $("#f-source").value.trim();
  if (source) p.source = source;
  else delete p.source;
  if (editing.isNew) p.slug = kebab($("#f-slug").value);
}

function autoSlug() {
  if (!editing.isNew || editing.slugTouched) return;
  const name = $("#f-name").value;
  const colour = $("#f-colour").value;
  $("#f-slug").value = name ? uniqueSlug(`${name} ${colour}`) : "";
}

async function addEditorFiles(files) {
  const list = [...files].filter((f) => f.type.startsWith("image/"));
  if (!list.length) return;
  readEditor();
  const slug = editing.product.slug || kebab(editing.product.name) || "product";
  const ul = $("#photos");
  for (const file of list) {
    const li = document.createElement("li");
    li.className = "photo uploading";
    li.innerHTML = `<div class="thumb"><img src="${URL.createObjectURL(file)}" alt=""></div><div class="label">Uploading…</div>`;
    ul.append(li);
  }
  try {
    const paths = await Promise.all(list.map((f) => uploadImage(f, slug)));
    editing.uploaded.push(...paths);
    editing.product.images.push(...paths);
    const firstPhoto = editing.product.images.length === paths.length;
    renderEditor();
    if (firstPhoto && !$("#f-colour").value) await runDetect();
  } catch (e) {
    toast(e.message, true);
    renderEditor();
  }
}

async function runDetect() {
  const src = editing.product.images[0];
  if (!src) return;
  const c = await detectColour(src);
  if (!c) return;
  $("#f-hex").value = c.hex;
  $("#f-colour").value = c.name;
  autoSlug();
}

function bindEditor() {
  const body = $("#editor-body");
  $("#f-name").addEventListener("input", autoSlug);
  $("#f-colour").addEventListener("input", autoSlug);
  $("#f-slug")?.addEventListener("input", () => (editing.slugTouched = true));
  $("#f-section").addEventListener("change", () => {
    readEditor();
    renderEditor();
  });
  $("#f-custom-sizes").addEventListener("change", (e) => {
    readEditor();
    const cat = section(editing.product.category);
    editing.product.sizes = e.target.checked ? [...(cat?.sizes ?? [])] : undefined;
    renderEditor();
  });
  $("#f-detect").addEventListener("click", runDetect);
  body.querySelectorAll("[data-swatch]").forEach((b) =>
    b.addEventListener("click", () => {
      const [hex, name] = b.dataset.swatch.split("|");
      $("#f-hex").value = hex;
      $("#f-colour").value = name;
      autoSlug();
    }),
  );

  // Photos: choose / drop / reorder / remove
  $("#f-files").addEventListener("change", (e) => addEditorFiles(e.target.files));
  const drop = $("#drop");
  drop.addEventListener("dragover", (e) => {
    e.preventDefault();
    drop.classList.add("over");
  });
  drop.addEventListener("dragleave", () => drop.classList.remove("over"));
  drop.addEventListener("drop", (e) => {
    e.preventDefault();
    drop.classList.remove("over");
    addEditorFiles(e.dataTransfer.files);
  });
  const images = editing.product.images;
  body.querySelectorAll("[data-move]").forEach((b) =>
    b.addEventListener("click", () => {
      const i = Number(b.dataset.i);
      const j = i + Number(b.dataset.move);
      if (j < 0 || j >= images.length) return;
      readEditor();
      [images[i], images[j]] = [images[j], images[i]];
      renderEditor();
    }),
  );
  body.querySelectorAll("[data-remove]").forEach((b) =>
    b.addEventListener("click", () => {
      readEditor();
      images.splice(Number(b.dataset.remove), 1);
      renderEditor();
    }),
  );
  let dragFrom = null;
  body.querySelectorAll(".photo[draggable]").forEach((li) => {
    li.addEventListener("dragstart", () => {
      dragFrom = Number(li.dataset.i);
      li.classList.add("dragging");
    });
    li.addEventListener("dragend", () => li.classList.remove("dragging"));
    li.addEventListener("dragover", (e) => e.preventDefault());
    li.addEventListener("drop", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const to = Number(li.dataset.i);
      if (dragFrom === null || dragFrom === to) return;
      readEditor();
      const [moved] = images.splice(dragFrom, 1);
      images.splice(to, 0, moved);
      dragFrom = null;
      renderEditor();
    });
  });

  $("#f-save").addEventListener("click", saveEditor);
  $("#f-delete")?.addEventListener("click", deleteEditing);
  $("#f-duplicate")?.addEventListener("click", () => {
    readEditor();
    // Same details, new colour/photos — e.g. adding another colourway.
    const copy = clone(editing.product);
    delete copy.slug;
    delete copy.source;
    copy.images = [];
    copy.colours = [{ name: "", hex: "#141414" }];
    closeEditor().then(() => openEditor(null, copy));
  });
}

async function saveEditor() {
  readEditor();
  const p = editing.product;
  if (!p.name) return toast("Give the product a name", true);
  if (editing.isNew) {
    p.slug = uniqueSlug(p.slug || `${p.name} ${p.colours[0].name}`);
    store.products.unshift(p);
  } else {
    const i = store.products.indexOf(editing.original);
    store.products[i] = p;
  }
  try {
    await save(editing.isNew ? `Created “${p.name}”` : `Saved “${p.name}”`);
  } catch (e) {
    // Roll back the in-memory change so the list matches what's on disk.
    if (editing.isNew) store.products.shift();
    else store.products[store.products.indexOf(p)] = editing.original;
    return toast(e.message, true);
  }
  // Photos removed in this edit (and not used elsewhere) are deleted from disk.
  const before = editing.original?.images ?? [];
  const gone = [...before, ...editing.uploaded].filter((src) => !store.products.some((x) => x.images.includes(src)));
  editing.uploaded = [];
  await deleteImages(gone);
  closeEditor(true);
  render();
}

async function deleteEditing() {
  const p = editing.original;
  if (!confirm(`Delete “${p.name}” and its photos?`)) return;
  store.products = store.products.filter((x) => x !== p);
  selected.delete(p.slug);
  await save(`Deleted “${p.name}”`);
  await deleteImages([...p.images, ...editing.uploaded].filter((src) => !store.products.some((x) => x.images.includes(src))));
  editing.uploaded = [];
  closeEditor(true);
  render();
}

async function closeEditor(saved = false) {
  if (!editing) return;
  // Photos uploaded during a cancelled edit are thrown away.
  if (!saved && editing.uploaded.length) await deleteImages(editing.uploaded);
  editing = null;
  $("#editor").hidden = true;
}

/* ------------------------------------------------------------------ */
/*  Bulk upload                                                        */
/* ------------------------------------------------------------------ */
const SIDE_ORDER = { front: 0, back: 1, side: 2, detail: 3 };

/** Read every file inside dropped folders (recursively), keeping their paths. */
async function filesFromDrop(dt) {
  const entries = [...dt.items].map((i) => i.webkitGetAsEntry?.()).filter(Boolean);
  if (!entries.length) return [...dt.files].map((file) => ({ file, path: file.name }));
  const out = [];
  const walk = async (entry) => {
    if (entry.isFile) {
      const file = await new Promise((res, rej) => entry.file(res, rej));
      out.push({ file, path: entry.fullPath.replace(/^\//, "") });
    } else if (entry.isDirectory) {
      const reader = entry.createReader();
      let batch;
      do {
        batch = await new Promise((res, rej) => reader.readEntries(res, rej));
        for (const e of batch) await walk(e);
      } while (batch.length);
    }
  };
  for (const e of entries) await walk(e);
  return out;
}

/** Match a folder name to a section: by alias, label, id, or singular forms. */
function sectionForFolder(folder) {
  if (!folder) return null;
  const f = folder.toLowerCase().trim();
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "").replace(/s$/, "");
  return (
    store.categories.find((c) => (c.aliases ?? []).some((a) => a.toLowerCase() === f)) ??
    store.categories.find((c) => c.label.toLowerCase() === f || c.slug === f) ??
    store.categories.find((c) => norm(c.label) === norm(f) || norm(c.slug) === norm(f) || norm(singular(c.label)) === norm(f)) ??
    null
  );
}

/**
 * Group files into products. "12.front.png" + "12.back.png" (or
 * "shirt-a_front.jpg" + "shirt-a_back.jpg", or "look-1.jpg" + "look-2.jpg")
 * in the same folder become one product, front first.
 */
function groupFiles(items) {
  const groups = new Map();
  for (const { file, path } of items) {
    if (!/\.(jpe?g|png|webp|avif|heic|tiff?)$/i.test(file.name)) continue;
    const parts = path.split("/");
    const folder = parts.length > 1 ? parts[parts.length - 2] : "";
    const base = file.name.replace(/\.[^.]+$/, "");
    let key = base;
    let order = 0;
    let m = base.match(/^(.*?)[\s._-]*(front|back|side|detail)$/i);
    if (m && m[1]) {
      key = m[1];
      order = SIDE_ORDER[m[2].toLowerCase()];
    } else if ((m = base.match(/^(.*?[a-z].*?)[\s._-]+(\d{1,2})$/i))) {
      key = m[1];
      order = Number(m[2]);
    }
    const id = `${folder}/${key}`;
    if (!groups.has(id)) groups.set(id, { folder, key, files: [] });
    groups.get(id).files.push({ file, order });
  }
  return [...groups.values()]
    .map((g) => ({ ...g, files: g.files.sort((a, b) => a.order - b.order).map((f) => f.file) }))
    .sort((a, b) => a.folder.localeCompare(b.folder) || a.key.localeCompare(b.key, undefined, { numeric: true }));
}

let bulkRows = [];

function openBulk() {
  openModal("Bulk upload");
  $(".modal").classList.remove("narrow");
  const fallback = section(view.section)?.slug ?? store.categories[0]?.slug;
  $("#modal-body").innerHTML = `
    <div class="notice">
      <b>How photos are grouped:</b> files in the same folder with the same name + <code>front</code>/<code>back</code>
      (e.g. <code>Shirts/12.front.png</code> and <code>Shirts/12.back.png</code>) become one product — front first.
      The folder name picks the section (e.g. <code>Lowers</code> → Joggers &amp; Track Pants); a photo on its own becomes its own product.
      You can drop the whole <code>SOL-Product-Photos</code> folder — products already in the store are recognised.
    </div>
    <label class="drop big" id="bulk-drop">
      <strong>Drop photos or folders here</strong>
      <small>or <u>choose files</u> · <a href="#" id="bulk-folder">choose a folder</a></small>
      <input type="file" id="bulk-files" accept="image/*" multiple hidden>
      <input type="file" id="bulk-dir" webkitdirectory multiple hidden>
    </label>
    <label class="field" style="max-width:360px"><span>Section for photos whose folder isn't recognised</span>
      <select id="bulk-fallback">${sectionOptions(fallback)}</select></label>`;
  $("#modal-foot").innerHTML = `<button class="btn" data-close>Cancel</button>`;

  const drop = $("#bulk-drop");
  drop.addEventListener("dragover", (e) => {
    e.preventDefault();
    drop.classList.add("over");
  });
  drop.addEventListener("dragleave", () => drop.classList.remove("over"));
  drop.addEventListener("drop", async (e) => {
    e.preventDefault();
    drop.classList.remove("over");
    startReview(await filesFromDrop(e.dataTransfer));
  });
  $("#bulk-files").addEventListener("change", (e) => startReview([...e.target.files].map((file) => ({ file, path: file.name }))));
  $("#bulk-folder").addEventListener("click", (e) => {
    e.preventDefault();
    $("#bulk-dir").click();
  });
  $("#bulk-dir").addEventListener("change", (e) =>
    startReview([...e.target.files].map((file) => ({ file, path: file.webkitRelativePath || file.name }))),
  );
}

const sectionOptions = (selectedSlug) =>
  store.categories
    .map((c) => `<option value="${esc(c.slug)}" ${c.slug === selectedSlug ? "selected" : ""}>${esc(DEPARTMENTS[c.department])} › ${esc(c.label)}</option>`)
    .join("");

function startReview(items) {
  const fallback = $("#bulk-fallback").value;
  const groups = groupFiles(items);
  if (!groups.length) return toast("No images found in that selection", true);
  bulkRows = groups.map((g, i) => {
    const cat = sectionForFolder(g.folder) ?? section(fallback);
    const source = g.folder ? `${g.folder}/${g.key}` : g.key;
    const existing = store.products.find((p) => p.source && p.source.toLowerCase() === source.toLowerCase());
    const numeric = /^\d+$/.test(g.key);
    return {
      id: i,
      files: g.files,
      urls: g.files.map((f) => URL.createObjectURL(f)),
      source,
      include: !existing,
      existing,
      mode: existing ? "skip" : "new",
      category: cat.slug,
      name: numeric ? "" : g.key.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      nameTouched: !numeric,
      colour: { name: "", hex: "#888888" },
      price: "",
      isNew: true,
      status: existing ? "Already in store" : "",
    };
  });
  renderReview();
  // Detect colours in the background, then fill in default names.
  bulkRows.forEach(async (row) => {
    const c = await detectColour(row.urls[0]);
    if (c) row.colour = c;
    if (!row.nameTouched) row.name = `${c?.name ?? ""} ${singular(section(row.category).label)}`.trim();
    updateRow(row);
  });
}

function renderReview() {
  const newCount = bulkRows.filter((r) => !r.existing).length;
  $("#modal-body").innerHTML = `
    <div class="notice">Found <b>${bulkRows.length}</b> product(s) — <b>${newCount}</b> new, <b>${bulkRows.length - newCount}</b> already in the store
      (skipped unless you choose “Replace photos”). Names and colours are suggested from the photos — check them before importing.</div>
    <table class="review">
      <thead><tr><th></th><th>Photos</th><th>Section</th><th>Name</th><th>Colour</th><th>Price ₹</th><th>New In</th><th>Status</th></tr></thead>
      <tbody>
        <tr class="applyall"><td></td><td><b>Apply to all</b></td>
          <td><select id="all-section"><option value="">—</option>${sectionOptions()}</select></td>
          <td><label class="inline"><input type="checkbox" id="all-draft"> Import as drafts (hidden until reviewed)</label></td>
          <td></td>
          <td><input type="number" id="all-price" min="0" placeholder="—"></td>
          <td><input type="checkbox" id="all-new" checked></td>
          <td><button class="btn small" id="all-apply">Apply</button></td></tr>
        ${bulkRows.map(rowHTML).join("")}
      </tbody>
    </table>`;
  $("#modal-foot").innerHTML = `
    <div class="progress" id="bulk-progress"><div></div></div>
    <button class="btn" data-close>Cancel</button>
    <button class="btn solid" id="bulk-import">Import</button>`;
  bindReview();
  updateImportLabel();
}

function rowHTML(r) {
  const extra = r.urls.length > 2 ? `<span>+${r.urls.length - 2}</span>` : "";
  return `<tr data-row="${r.id}" class="${r.include ? "" : "off"}">
    <td><input type="checkbox" data-f="include" ${r.include ? "checked" : ""} aria-label="Include"></td>
    <td><div class="thumbs">${r.urls.slice(0, 2).map((u) => `<img src="${u}" alt="">`).join("")}${extra}</div>
      <small class="muted">${esc(r.source)}</small></td>
    <td><select data-f="category">${sectionOptions(r.category)}</select></td>
    <td><input type="text" data-f="name" value="${esc(r.name)}" placeholder="Product name"></td>
    <td><div class="row"><input type="color" data-f="hex" value="${esc(r.colour.hex)}"><input type="text" data-f="colour" value="${esc(r.colour.name)}" placeholder="Colour" style="width:110px"></div></td>
    <td><input type="number" data-f="price" min="0" value="${esc(r.price)}" placeholder="${section(r.category).price}"></td>
    <td><input type="checkbox" data-f="isNew" ${r.isNew ? "checked" : ""}></td>
    <td>${
      r.existing
        ? `<select data-f="mode"><option value="skip" ${r.mode === "skip" ? "selected" : ""}>Skip (exists)</option><option value="replace" ${r.mode === "replace" ? "selected" : ""}>Replace photos</option><option value="new" ${r.mode === "new" ? "selected" : ""}>Add as new</option></select>`
        : ""
    } <span class="status" data-status></span></td>
  </tr>`;
}

function updateRow(r) {
  const tr = $(`tr[data-row="${r.id}"]`);
  if (!tr) return;
  const set = (f, v) => {
    const el = tr.querySelector(`[data-f="${f}"]`);
    if (el && document.activeElement !== el) el.value = v;
  };
  set("name", r.name);
  set("hex", r.colour.hex);
  set("colour", r.colour.name);
}

function bindReview() {
  $("#modal-body tbody").addEventListener("input", (e) => {
    const tr = e.target.closest("tr[data-row]");
    if (!tr) return;
    const r = bulkRows[Number(tr.dataset.row)];
    const f = e.target.dataset.f;
    if (f === "include") {
      r.include = e.target.checked;
      tr.classList.toggle("off", !r.include);
      if (r.include && r.existing && r.mode === "skip") {
        r.mode = "replace";
        tr.querySelector('[data-f="mode"]').value = "replace";
      }
    } else if (f === "name") {
      r.name = e.target.value;
      r.nameTouched = true;
    } else if (f === "hex") r.colour.hex = e.target.value;
    else if (f === "colour") r.colour.name = e.target.value;
    else if (f === "price") r.price = e.target.value;
    else if (f === "isNew") r.isNew = e.target.checked;
    else if (f === "category") {
      r.category = e.target.value;
      tr.querySelector('[data-f="price"]').placeholder = section(r.category).price;
      if (!r.nameTouched) {
        r.name = `${r.colour.name} ${singular(section(r.category).label)}`.trim();
        updateRow(r);
      }
    } else if (f === "mode") {
      r.mode = e.target.value;
      r.include = r.mode !== "skip";
      tr.querySelector('[data-f="include"]').checked = r.include;
      tr.classList.toggle("off", !r.include);
    }
    updateImportLabel();
  });
  $("#all-apply").addEventListener("click", () => {
    const sec = $("#all-section").value;
    const price = $("#all-price").value;
    const isNew = $("#all-new").checked;
    for (const r of bulkRows) {
      if (sec) {
        r.category = sec;
        if (!r.nameTouched) r.name = `${r.colour.name} ${singular(section(sec).label)}`.trim();
      }
      if (price !== "") r.price = price;
      r.isNew = isNew;
    }
    renderReview();
  });
  $("#bulk-import").addEventListener("click", runImport);
}

function updateImportLabel() {
  const n = bulkRows.filter((r) => r.include).length;
  const btn = $("#bulk-import");
  if (!btn) return;
  btn.textContent = n ? `Import ${n} product${n === 1 ? "" : "s"}` : "Nothing selected";
  btn.disabled = !n;
}

async function runImport() {
  const rows = bulkRows.filter((r) => r.include);
  const missing = rows.find((r) => !r.name.trim() && r.mode !== "replace");
  if (missing) return toast(`Name missing for ${missing.source}`, true);
  const asDraft = $("#all-draft").checked;
  $("#bulk-import").disabled = true;
  $$("#modal-body input, #modal-body select").forEach((el) => (el.disabled = true));
  const bar = $("#bulk-progress div");
  const replaced = [];
  const reserved = new Set();
  let done = 0;
  let failed = 0;

  const status = (r, text, cls = "") => {
    const el = $(`tr[data-row="${r.id}"] [data-status]`);
    if (el) {
      el.textContent = text;
      el.className = `status ${cls}`;
    }
  };

  const work = async (r) => {
    status(r, "Uploading…", "warn");
    const target = r.mode === "replace" ? r.existing : null;
    const paths = [];
    try {
      // Reserve the ID now so rows uploading in parallel can't take it too.
      const slug = target ? target.slug : uniqueSlug(`${r.name} ${r.colour.name}`, reserved);
      reserved.add(slug);
      for (const f of r.files) paths.push(await uploadImage(f, slug));
      if (target) {
        replaced.push(...target.images);
        target.images = paths;
      } else {
        // Only a fully uploaded product is added to the store.
        store.products.unshift({
          slug,
          name: r.name.trim(),
          category: r.category,
          ...(r.price !== "" ? { price: Number(r.price) } : {}),
          colours: [{ name: r.colour.name.trim(), hex: r.colour.hex }],
          isNew: r.isNew,
          bestseller: false,
          draft: asDraft,
          images: paths,
          source: r.source,
        });
      }
      status(r, target ? "Photos replaced ✓" : "Added ✓", "ok");
    } catch (e) {
      failed++;
      await deleteImages(paths).catch(() => {}); // photos of a half-uploaded product
      status(r, e.message, "err");
    }
    done++;
    bar.style.width = `${(done / rows.length) * 100}%`;
    if (done % 10 === 0) await save("").catch(() => {});
  };

  // Three products upload at a time.
  const queue = [...rows];
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (queue.length) await work(queue.shift());
    }),
  );

  try {
    await save("");
    await deleteImages(replaced.filter((src) => !store.products.some((p) => p.images.includes(src))));
    toast(`Imported ${rows.length - failed} product(s)${failed ? ` · ${failed} failed` : ""}`, failed > 0);
  } catch (e) {
    toast(e.message, true);
  }
  $("#modal-foot").innerHTML = `<div class="progress"><div style="width:100%"></div></div><button class="btn solid" data-close>Done</button>`;
  render();
}

/* ------------------------------------------------------------------ */
/*  Sections                                                           */
/* ------------------------------------------------------------------ */
function openSections() {
  openModal("Sections");
  $(".modal").classList.add("narrow");
  $("#modal-body").innerHTML = `
    <p class="muted" style="margin:0">Sections are the categories in the site menu. Their price, sizes and text are the defaults for every product inside them.</p>
    <table class="sections-table">
      <thead><tr><th>Section</th><th>Department</th><th>Default price</th><th>Products</th><th></th></tr></thead>
      <tbody>${store.categories
        .map(
          (c, i) => `<tr><td><b>${esc(c.label)}</b><br><small class="muted">/shop/${esc(c.department)}/${esc(c.slug)}</small></td>
          <td>${esc(DEPARTMENTS[c.department])}</td><td>${money(c.price)}</td>
          <td>${store.products.filter((p) => p.category === c.slug).length}</td>
          <td style="white-space:nowrap"><button class="btn small ghost" data-up="${i}" title="Move up">↑</button><button class="btn small" data-edit="${i}">Edit</button></td></tr>`,
        )
        .join("")}</tbody>
    </table>`;
  $("#modal-foot").innerHTML = `<div class="left"><button class="btn" id="sec-add">+ New section</button></div><button class="btn solid" data-close>Done</button>`;
  $$("[data-edit]").forEach((b) => b.addEventListener("click", () => editSection(Number(b.dataset.edit))));
  $$("[data-up]").forEach((b) =>
    b.addEventListener("click", async () => {
      const i = Number(b.dataset.up);
      if (!i) return;
      [store.categories[i - 1], store.categories[i]] = [store.categories[i], store.categories[i - 1]];
      await save("Order saved");
      openSections();
      render();
    }),
  );
  $("#sec-add").addEventListener("click", () => editSection(-1));
}

function editSection(index) {
  const isNew = index < 0;
  const c = isNew
    ? { slug: "", label: "", department: "clothing", price: 1999, sizes: ["S", "M", "L", "XL", "XXL"], description: "", details: [], aliases: [] }
    : clone(store.categories[index]);
  const inSection = store.products.filter((p) => p.category === c.slug);
  openModal(isNew ? "New section" : `Edit section — ${c.label}`);
  $(".modal").classList.add("narrow");
  $("#modal-body").innerHTML = `
    <div class="grid2">
      <label class="field"><span>Name</span><input type="text" id="s-label" value="${esc(c.label)}" placeholder="e.g. Polo T-Shirts"></label>
      <label class="field"><span>Department (menu)</span><select id="s-dept">${Object.entries(DEPARTMENTS)
        .map(([k, v]) => `<option value="${k}" ${k === c.department ? "selected" : ""}>${v}</option>`)
        .join("")}</select></label>
    </div>
    <div class="grid2">
      <label class="field"><span>Default price (₹)</span><input type="number" id="s-price" min="0" value="${esc(c.price)}"></label>
      <label class="field"><span>ID / URL</span><input type="text" id="s-slug" value="${esc(c.slug)}" ${isNew ? "" : "readonly"} placeholder="auto from name">
        <small>${isNew ? "Used in links: /shop/…/id" : "Fixed — products link to it"}</small></label>
    </div>
    <label class="field"><span>Default sizes</span><input type="text" id="s-sizes" value="${esc(c.sizes.join(", "))}" placeholder="S, M, L, XL"></label>
    <label class="field"><span>Default description</span><textarea id="s-desc" rows="3">${esc(c.description)}</textarea></label>
    <label class="field"><span>Default details <small>— one per line</small></span><textarea id="s-details" rows="4">${esc(c.details.join("\n"))}</textarea></label>
    <label class="field"><span>Tile photo on the home page</span><select id="s-cover"><option value="">— first product —</option>${inSection
      .map((p) => `<option value="${esc(p.slug)}" ${p.slug === c.cover ? "selected" : ""}>${esc(p.name)} · ${esc(p.colours[0]?.name ?? "")}</option>`)
      .join("")}</select></label>
    <label class="field"><span>Bulk-upload folder names</span><input type="text" id="s-aliases" value="${esc((c.aliases ?? []).join(", "))}" placeholder="e.g. Lowers, Track Pants">
      <small>Photos in folders with these names go into this section.</small></label>`;
  $("#modal-foot").innerHTML = `
    <div class="left">${!isNew && !inSection.length ? `<button class="btn small danger" id="s-delete">Delete section</button>` : ""}</div>
    <button class="btn" id="s-back">Back</button>
    <button class="btn solid" id="s-save">${isNew ? "Create section" : "Save section"}</button>`;
  if (isNew) $("#s-label").addEventListener("input", (e) => ($("#s-slug").value = kebab(e.target.value)));
  $("#s-back").addEventListener("click", openSections);
  $("#s-delete")?.addEventListener("click", async () => {
    if (!confirm(`Delete the empty section “${c.label}”?`)) return;
    store.categories.splice(index, 1);
    await save("Section deleted");
    openSections();
    render();
  });
  $("#s-save").addEventListener("click", async () => {
    const lines = (v) => v.split("\n").map((s) => s.trim()).filter(Boolean);
    const list = (v) => v.split(",").map((s) => s.trim()).filter(Boolean);
    const next = {
      ...c,
      label: $("#s-label").value.trim(),
      department: $("#s-dept").value,
      price: Number($("#s-price").value) || 0,
      sizes: list($("#s-sizes").value),
      description: $("#s-desc").value.trim(),
      details: lines($("#s-details").value),
      aliases: list($("#s-aliases").value),
    };
    const cover = $("#s-cover").value;
    if (cover) next.cover = cover;
    else delete next.cover;
    if (isNew) next.slug = kebab($("#s-slug").value || next.label);
    if (!next.label) return toast("Give the section a name", true);
    if (isNew && store.categories.some((x) => x.slug === next.slug)) return toast("A section with that ID exists", true);
    const backup = clone(store.categories);
    if (isNew) store.categories.push(next);
    else store.categories[index] = next;
    try {
      await save(isNew ? `Section “${next.label}” created` : "Section saved");
    } catch (e) {
      store.categories = backup;
      return toast(e.message, true);
    }
    openSections();
    render();
  });
}

/* ------------------------------------------------------------------ */
/*  Publish + cleanup                                                  */
/* ------------------------------------------------------------------ */
async function openPublish() {
  openModal("Publish to the live site");
  $(".modal").classList.add("narrow");
  $("#modal-body").innerHTML = `<p class="muted">Checking…</p>`;
  $("#modal-foot").innerHTML = `<button class="btn" data-close>Close</button>`;
  const g = await api("/api/git").catch(() => ({ repo: false }));
  if (!g.repo) {
    $("#modal-body").innerHTML = `
      <div class="notice">Your changes are already saved in this project — <b>npm run dev</b> shows them at
        <a href="http://localhost:3000" target="_blank" rel="noopener">localhost:3000</a>.<br><br>
        To push them to the live website, this folder needs to be a git repository connected to your host
        (e.g. GitHub → Vercel). See <code>admin/README.md → Publishing</code>. Once that's set up, this button commits
        the catalogue and photos and pushes them, and the host rebuilds the site.</div>`;
    return;
  }
  const status = g.hosted
    ? `${g.changes ? `<b>${g.changes}</b> unpublished change(s)` : "Nothing new to publish"} — edits are kept in this browser until you publish.
       Publishing updates the live site in about 2–4 minutes.`
    : `Branch <b>${esc(g.branch)}</b> · ${g.changes ? `<b>${g.changes}</b> unpublished change(s) to the catalogue/photos` : "nothing new to publish"}
      ${g.remote ? "" : "<br>No remote is set — changes will be committed locally only."}`;
  $("#modal-body").innerHTML = `
    <div class="notice">${status}</div>
    <label class="field"><span>What changed? <small>(optional)</small></span>
      <input type="text" id="pub-msg" placeholder="e.g. Added 12 new shirts, updated knit prices"></label>
    <pre class="log" id="pub-log" hidden></pre>`;
  $("#modal-foot").innerHTML = `${g.hosted && g.changes ? `<button class="btn ghost danger" id="pub-discard">Discard edits</button>` : ""}<button class="btn" data-close>Close</button><button class="btn solid" id="pub-go" ${g.changes ? "" : "disabled"}>Publish now</button>`;
  $("#pub-discard")?.addEventListener("click", discardDraft);
  $("#pub-go").addEventListener("click", async () => {
    const btn = $("#pub-go");
    btn.disabled = true;
    btn.textContent = "Publishing…";
    const log = $("#pub-log");
    log.hidden = false;
    try {
      const r = await api("/api/publish", { method: "POST", json: { message: $("#pub-msg").value } });
      log.textContent = r.log;
      toast("Published");
    } catch (e) {
      log.textContent = e.message;
      toast("Publish failed — see log", true);
    }
    btn.textContent = "Done";
    refreshGit();
  });
}

async function cleanup() {
  const { unused, bytes } = await api("/api/images/unused");
  if (!unused.length) return toast("No unused photos — all clean");
  if (!confirm(`Delete ${unused.length} photo file(s) no product uses (${(bytes / 1048576).toFixed(1)} MB)?`)) return;
  const r = await deleteImages(unused);
  toast(`Deleted ${r.deleted} unused photo(s)`);
}

/* ------------------------------------------------------------------ */
/*  Modal plumbing + global events                                     */
/* ------------------------------------------------------------------ */
function openModal(title) {
  $("#modal-title").textContent = title;
  $("#modal").hidden = false;
}
function closeModal() {
  bulkRows.forEach((r) => r.urls.forEach((u) => URL.revokeObjectURL(u)));
  bulkRows = [];
  $("#modal").hidden = true;
}

document.addEventListener("click", (e) => {
  const t = e.target;
  if (t.closest("#editor [data-close]")) return void closeEditor();
  if (t.closest("#modal [data-close]")) return void closeModal();

  const nav = t.closest("[data-section]");
  if (nav) {
    e.preventDefault();
    view.section = nav.dataset.section;
    selected.clear(); // never bulk-edit products you can't see
    return render();
  }
  const bulkBtn = t.closest("[data-bulk]");
  if (bulkBtn) return void bulk(bulkBtn.dataset.bulk).catch((err) => toast(err.message, true));

  const card = t.closest(".card");
  if (card) {
    const slug = card.dataset.slug;
    if (t.closest(".check")) {
      if (t.tagName !== "INPUT") return;
      if (t.checked) selected.add(slug);
      else selected.delete(slug);
      card.classList.toggle("selected", t.checked);
      $("#grid").classList.toggle("selecting", selected.size > 0);
      return renderBulkbar();
    }
    if (selected.size && (e.metaKey || e.ctrlKey || e.shiftKey)) {
      if (selected.has(slug)) selected.delete(slug);
      else selected.add(slug);
      return render();
    }
    return openEditor(slug);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!$("#modal").hidden) closeModal();
  else if (!$("#editor").hidden) closeEditor();
});

$("#search").addEventListener("input", (e) => {
  view.q = e.target.value;
  render();
});
$("#sort").addEventListener("change", (e) => {
  view.sort = e.target.value;
  render();
});
$("#select-all").addEventListener("change", (e) => {
  for (const p of visibleProducts()) {
    if (e.target.checked) selected.add(p.slug);
    else selected.delete(p.slug);
  }
  render();
});
if (HOSTED) {
  const out = document.createElement("button");
  out.className = "btn ghost";
  out.textContent = "Log out";
  out.addEventListener("click", async () => {
    await remote("/logout", { method: "POST" }).catch(() => {});
    location.reload();
  });
  $(".top-actions").append(out);
}
$("#btn-add").addEventListener("click", () => openEditor(null));
$("#btn-bulk").addEventListener("click", openBulk);
$("#btn-sections").addEventListener("click", openSections);
$("#btn-publish").addEventListener("click", () => openPublish().catch((err) => toast(err.message, true)));
$("#btn-cleanup").addEventListener("click", () => cleanup().catch((err) => toast(err.message, true)));

// A product photo that doesn't exist yet (e.g. placeholder products) → "No photo".
document.addEventListener(
  "error",
  (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.closest(".card .thumb")) return;
    if (img.classList.contains("front")) img.outerHTML = `<span class="no-photo">Photo missing</span>`;
    else img.remove();
  },
  true,
);

// Don't let a stray drop outside a drop zone open the image in the tab.
window.addEventListener("dragover", (e) => e.preventDefault());
window.addEventListener("drop", (e) => e.preventDefault());

load().catch((e) => toast(e.message, true));
