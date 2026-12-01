# S.O.L admin portal (local only)

A private tool for adding and updating products. It runs on your computer only
and is **not** part of the website — nothing in this folder is ever deployed.

```bash
npm run admin        # → http://localhost:4300
npm run dev          # (second terminal) the site at http://localhost:3000 — shows your changes instantly
```

## What it edits

| What | Where it's saved |
|---|---|
| Sections, products, prices, colours, sizes, text, New In / Bestseller / Draft | `src/data/store.json` |
| Photos (resized to max 1600 × 2000, optimised JPEG) | `public/images/products/` |

## Everyday tasks

- **Add one product** — **+ Add product** → drop the photos (1st = front, 2nd = back), name, section,
  colour (or *Detect from photo*), price → **Create product**. Leave price/sizes/description blank to use
  the section's defaults.
- **Edit** — click any product. Drag photos to reorder; ✕ removes one (the file is deleted on save).
- **Duplicate** — in the editor, makes a copy for another colourway (add its photos and colour).
- **Bulk upload** — drop photos or whole folders. Files are grouped into products by name:
  `Shirts/12.front.png` + `Shirts/12.back.png` → one shirt (front first). Other patterns that work:
  `oxford_front.jpg` / `oxford_back.jpg`, `look-1.jpg` / `look-2.jpg`. The folder name picks the section
  (set extra folder names per section under *Manage sections → Bulk-upload folder names*).
  Review the table (names and colours are suggested from the photos), then **Import**. Products already in
  the store (same folder/number) are recognised and skipped — or choose *Replace photos*.
- **Bulk edit** — tick products (or *Select all*), then set price, move section, mark New/Bestseller,
  hide as draft, or delete.
- **Drafts** — hidden from the site but kept here, for products you're still preparing.
- **Sections** — *Manage sections*: rename, reorder the menu, default price/sizes/description, the home
  tile photo, and add new sections (e.g. Polo T-Shirts).
- **Clean up unused photos** — deletes image files no product uses any more.

## Publishing

Saving updates the project files straight away. To update the **live** site, the project must be a git
repository connected to your host (e.g. GitHub → Vercel/Netlify, which rebuild on every push):

```bash
git init && git add . && git commit -m "Initial commit"
git remote add origin <your-repo-url> && git push -u origin main
```

After that, the **Publish** button commits only `src/data/store.json` and `public/images` and pushes them.
The dot on the button is amber when there are unpublished changes, green when everything is live.

## Safety

The server listens on `127.0.0.1` only, refuses requests that don't come from `localhost`, and only writes
inside `src/data/store.json` and `public/images/products/`.
