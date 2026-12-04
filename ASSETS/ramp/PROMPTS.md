# Ramp teaser — AI image + video prompts

Home section: `src/components/home/RampTeaser.tsx` (data: `rampTeaser` in `src/data/home.ts`).
The section picks up whatever exists in `/public`, in this order:

| Slot | File | Spec |
|---|---|---|
| Video (desktop) | `public/video/ramp-teaser.mp4` | 16:9, 1920×1080, 6–10 s, seamless loop, **no audio**, H.264 |
| Video (mobile)  | `public/video/ramp-teaser-mobile.mp4` | 9:16, 1080×1920, same clip recomposed |
| Photo (desktop) | `public/images/ramp/ramp-teaser.jpg` | 16:9, ≥ 1672×941 — also the video poster |
| Photo (mobile)  | `public/images/ramp/ramp-teaser-mobile.jpg` | 9:16, ≥ 941×1672 |

Right now the photo slots hold copies of `ASSETS/hero-carousel/sol-hero-05-corridor(-mobile).png`.
Hand Claude the raw video export; it gets compressed (target ≤ 4 MB desktop, ≤ 3 MB mobile) and dropped in.

Keep the mannequin look of the hero series: glossy black, faceless, sunglasses, bright ivory daylight,
photorealistic, NO logos, text or watermarks.

---

## 1. Photo — ChatGPT (continue in the ScaleHour hero chat so the mannequins match)

Attach: `ASSETS/ramp/upload-ramp.jpg` — style reference on top (`sol-hero-05-corridor.png`), garment
board below: A Shirts/50 (black flame-print shirt), B Pullovers/2 (olive half-zip), C Jeans/5 (mid-blue
relaxed wide-leg), D Lowers/7 (olive-gold track pants with contrast side stripes).

What changed vs. the first draft (more premium, closer to the hero series):
- every mannequin fully dressed in a complete look (no bare torsos), outfits assigned per walker;
- the runway is a monolithic honed-travertine slab with a thin line of warm light grazing its edge;
- seating is sculptural ivory bouclé benches, **empty** — no audience, no people;
- garment prints kept faithful but with NO text, logos or brand marks (the reference shirt has lettering,
  the track pants a logo);
- one-point perspective with a calm lower-left for the headline; slower, show-like stride.

> Image 6 of the same series: a SOL runway show. Same mannequins as the reference on top (glossy black,
> faceless, sunglasses), same bright ivory daylight world, photorealistic editorial fashion photography,
> 16:9.
> Scene: a tall, sunlit travertine gallery hall. Down its centre runs a long, low, monolithic runway
> slab of honed ivory travertine, straight toward the camera, a thin line of warm sunlight grazing its
> edge. Tall arched windows along one side throw soft diagonal stripes of morning light across the
> floor. Either side, a single row of sculptural ivory bouclé benches — completely empty, no audience,
> no people. Quiet luxury, very minimal, no clutter.
> Four mannequins walk down the runway in single file toward the camera, evenly spaced, the front one
> mid-stride about a third of the way from the camera, the others receding and softly out of focus.
> Calm, confident show walk, one arm swinging, fabric moving naturally. Outfits, faithful colours and
> cut from the board:
> 1 (front) — A black shirt with the pink-and-yellow flame print rising from the hem, worn loose over
>   C mid-blue relaxed wide-leg jeans, white sneakers;
> 2 — B olive half-zip pullover with D olive-gold track pants (contrast side stripes), white sneakers;
> 3 — crisp white shirt, charcoal pleated wide trousers, dark loafers;
> 4 — ecru knit polo, stone wide trousers.
> All fully dressed. NO logos, NO text or lettering on any garment, no brand marks.
> Eye-level camera, centred one-point perspective, 35 mm lens, shallow depth of field. Keep the
> lower-left quarter calm and uncluttered (a headline will sit there). Soft warm ivory grade, gentle
> contrast. No text, no logos, no watermark.

Then (mobile):

> Same image recomposed for mobile, 9:16 portrait: same hall, same four walkers in the same outfits,
> centred one-point perspective. Runway and walkers in the upper 55 %; the lower 45 % is quiet runway
> slab and floor with soft light, calm enough for a headline. No text, no logos, no watermark.

Save as `ramp-teaser.png` / `ramp-teaser-mobile.png` → Claude converts them to the `.jpg` slots.

---

## 2. Video — Google Flow (Veo), image-to-video

First frame: the new desktop photo (then the mobile photo, 9:16). 8 s, sound off.

> Photorealistic luxury fashion film, one continuous shot, no cuts. Starting exactly from this frame:
> the glossy black faceless mannequins walk slowly toward the camera down the travertine runway in a
> calm, measured runway walk — natural arm swing, shirts and trousers moving softly with each step.
> The camera dollies in extremely slowly and smoothly at eye level. Warm morning sunlight through the
> tall windows; faint dust motes drift in the light beams. All four walkers stay in frame the whole
> time. Quiet, premium, bright ivory and travertine tones. The mannequins keep their exact outfits,
> colours, prints and sunglasses throughout; their heads stay smooth and faceless. No people, no
> audience, no faces, no text, no logos, no flicker, no morphing of hands, feet or garments.

Loop: the clip's tail gets crossfaded into its head with ffmpeg (≈0.8 s) so it repeats smoothly.
Reject takes where hands melt, prints drift or clothes change colour.
