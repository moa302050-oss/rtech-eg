---
name: rtech-imagery
description: Rules for every photograph and graphic on R-TECH: licensing, what may be shown, formats, aspect ratios and how images are embedded. Use before adding, replacing or generating any image.
---

# R-TECH imagery

## Licensing

Only two sources are acceptable: a photo R-TECH owns, or a licensed photo whose licence is recorded. The hero sky is a Pexels photo (`pexels.com/photo/photo-of-clouds-during-golden-hour-1055332/`, Pexels licence, free for commercial use, no attribution required) and the licence is written in an HTML comment right beside the image. Keep that comment. When you add a licensed photo, add the same kind of comment: source URL and licence.

Never use a random image found in a search, a competitor's photo, or a screenshot of another platform.

## What may be shown

- Unit photos must be the actual unit. Never illustrate a listing with a different unit's interior.
- Never present a generated or composite interior as a real unit. If an image is generated, it is decoration and must not sit inside a unit card or a property modal.
- No stock photo of a smiling agent, a handshake, a family receiving keys, or a person pointing at a building. R-TECH has no brokers and no stock people.
- No text baked into a photo. All text is HTML so it can be translated, read and edited.
- No before/after finishing collage unless both images are the same unit and the partner has approved its use.

## Technical rules

- Hero: 1600×1200 (4:3), first shot inline with `fetchpriority="high"`, the rest lazy.
- Unit cards: 3:4 portrait, 1200px wide source, `object-fit:cover`.
- Finishing block: 5:4, 1400×1120.
- Format JPEG or WebP. Compress to the smallest size that still looks clean on a phone; a unit card over ~120KB is too heavy.
- Decorative images carry `alt=""` and `aria-hidden` on the wrapper. A meaningful image gets a short Arabic `alt` that says what is in it, not "صورة وحدة".

## How images are embedded

The current build is `v13/`, and it references real files in `v13/img/`: the owner's hero composite (`hero-his.png`, used as pixels and never redrawn), `logo-mark.png`, the area and facade photographs, `interior-800/1400.webp`, and the per-unit card photos under `v13/img/u/`. The card markup sets `width`/`height` and `loading="lazy"` on each. Add a new image as a WebP in `v13/img/` and reference it relatively; a missing file is a visible hole in the card, not a silent removal, so check the network tab after adding one. Every image's provenance and licence goes in `v13/CREDITS.md`.

`v2/index.html` used a different approach: a data-URI map (`window.RTECH_IMG`, `imgSrc()`), which is why that file is 1 MB. Do not bring it into `v13/`: the HTML stays small and the images stay files.

## The sample label travels with the image

Any image inside a unit card, a map card or the property modal is sample data today. It stays under the sample-data rules in `rtech-data-rules`, and the footer sentence stays on every page that shows one.

## The photo gate before a listing goes out

A listing is not published until its photos pass this list. It is a review, not a shoot:

- **Real photos of that unit.** Not a render, not a stock interior, not another unit in the same compound, not a brochure image. If the owner sent a brochure, the listing waits for photos of the actual flat.
- **No people.** No stock person, no handshake, no family with keys, no agent smiling in the frame.
- **No other company's mark.** No watermark, no logo, no phone number, no filter text from another platform.
- **Nothing misleading.** No shot that implies a view, a garden, a roof or a pool the unit does not have. No crop that hides a problem the photo shows.
- **Enough to judge.** At least the main room, the kitchen, the bathroom, and one exterior or the building. A single photo is a rejected listing, not a thin one.
- **Orientation and weight.** Landscape 4:3 for cards, under ~120KB after compression, no stretched or rotated frames.

If a photo fails, the answer is «محتاجين صورة أوضح لكذا» — not a note on the listing and not a generated replacement. Generated images are never a unit photo.
