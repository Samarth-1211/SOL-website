# S.O.L — images to generate

Drop each file into `public/images/...` with **exactly** the filename shown.
It appears on the site automatically (refresh in dev / rebuild for prod).
Until then the site shows a neutral placeholder, so you can add images one at a time.

Save as **.jpg** (quality ~85). Generate at the size listed or larger. Next.js compresses
and resizes everything automatically.

---

## 0. Style rules (paste this at the end of every prompt)

> Photographed for a premium menswear e-commerce site in the style of COS / H&M Studio.
> Warm, soft, diffused studio light. Muted, natural palette of cream, ecru, sand, stone,
> chocolate brown, black and white only. No text, no logos, no watermarks, no props unless stated.
> Photorealistic, sharp fabric texture, true-to-life colour.

**Consistency tip:** the hero uses faceless **matte-black mannequins**. Use the same idea for
product shots: it matches the brand, and AI handles it far better than human faces
(no weird hands or changing faces between photos).

---

## 1. Hero — ✅ done
Already using `src/assets/images/hero/showroom.png` (desktop) and `showroom-mobile.png` (mobile).

---

## 2–3. Products & section tiles — use the admin portal

All product photos are managed in the local admin portal (`npm run admin` → http://localhost:4300,
see `admin/README.md`): add products one by one or bulk-upload whole folders
(e.g. `ASSETS/SOL-Product-Photos`). Photos are optimised and saved to `public/images/products/`;
names, prices, colours and sections are saved in `src/data/store.json`.
Each section's home-page tile uses the front photo of a product you pick under *Manage sections*.

Still to photograph: Polo T-Shirts (folder empty), `Shirts/41` front, `Lowers/6` back, and the
footwear/accessory placeholders (sneaker, loafer, Chelsea boot, belt, weekender bag, sunglasses).

---

## 4. Editorial tiles — `public/images/editorial/` · portrait 4:5 · 1600×2000

| File | Prompt |
|---|---|
| `smart-edit.jpg` | Vertical 4:5 editorial photo: a faceless matte-black mannequin seated on a black leather chair wearing a cream knit polo, chocolate wide pleated trousers and black penny loafers, in a dark warm showroom with a soft amber glow in the background. + style rules. |
| `weekend-edit.jpg` | Vertical 4:5 editorial photo: a faceless matte-black mannequin sitting on a stone plinth wearing a brown hoodie, ecru cargo trousers and white sneakers, folded knitwear stacked beside it, warm daylight, calm minimal room. + style rules. |

---

## 5. Footwear banner — `public/images/banners/`

| File | Size | Prompt |
|---|---|---|
| `footwear-desktop.jpg` | 21:9 · 2400×1030 | Wide 21:9 photo: white leather sneakers, black penny loafers and brown suede Chelsea boots arranged on stepped dark stone plinths, **right half of frame**, left half empty dark warm wall for text, low amber rim light, polished dark floor reflection. + style rules. |
| `footwear-mobile.jpg` | 4:5 · 1200×1500 | Same scene, vertical 4:5, shoes in the **top two-thirds**, empty dark floor at the bottom for text. |

---

### Total
8 category tiles (+6 later) · 40 product photos · 2 editorial · 2 banner.
Start with **categories + editorial + banner (12 images)**. That alone makes the home page look finished.
