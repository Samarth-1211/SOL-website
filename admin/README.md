# S.O.L admin portal

A private tool for adding and updating products. Two ways to use the same portal:

- **Online** at `https://<your-domain>/admin/<ADMIN_PATH>` — password-protected, works from any computer or
  phone. See [Hosted admin](#hosted-admin-online) below.
- **Local** with `npm run admin` — runs on your computer only, writes the project files directly.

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

## Hosted admin (online)

Served by the website itself (`src/app/admin/[key]/[[...path]]/route.ts`). The secret URL and password are
checked on Cloudflare, never in the browser, so they can't be read from the page's code.

**How it saves:** edits are kept *in your browser* (they survive closing the tab) until you press
**Publish**. Publishing makes one commit to GitHub with `store.json` and the photos, and Cloudflare rebuilds the
live site in about 2–4 minutes. Photos are resized to max 1600 × 2000 JPEG in the browser before upload.
Unpublished edits exist only in the browser you made them in — publish before switching device.
**Publish → Discard edits** throws them away.

If someone else publishes (or a code change edits `store.json`) while you have unpublished edits, the next
load asks whether to keep yours or take the live version, and a stale publish is refused rather than
overwriting.

### Setup (one time)

1. **Secrets** — run `npm run admin:secrets`. It prints a random 64-character `ADMIN_PATH` and an `ADMIN_PASSWORD`.
2. **GitHub token** — GitHub → Settings → Developer settings → Fine-grained tokens → *Generate new token*.
   Repository access: *Only select repositories* → `SOL-website`. Permissions: *Contents → Read and write*.
   Pick an expiry (e.g. 1 year) and note it — publishing stops working when the token expires.
3. **Cloudflare** — Workers & Pages → `sol-website` → Settings → Variables and Secrets → add three
   **Secrets**: `ADMIN_PATH`, `ADMIN_PASSWORD`, `GITHUB_TOKEN`. Optional plain variables: `GITHUB_REPO`
   (default `Samarth-1211/SOL-website`), `GITHUB_BRANCH` (default `main`).
4. Open `https://<your-domain>/admin/<ADMIN_PATH>` and log in.

Until `ADMIN_PATH` (≥ 32 characters) and `ADMIN_PASSWORD` (≥ 12) are set, every `/admin/...` URL is a 404.
To lock everyone out, change either secret — that also ends all logins. Sessions last 8 hours.

To try it with `npm run dev`, put the same three values in `.env.local` (git-ignored).
