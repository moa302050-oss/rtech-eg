---
name: rtech-unit-reel
description: How to turn one R-TECH unit into a 12-second vertical reel (1080×1920) that stays inside the approved palette and the copy rules. Use when a unit needs a video for the feed, a story, WhatsApp or an ad, and whenever someone asks for a unit video, a reel, a promo clip or motion content for a listing.
---

# R-TECH unit reel

One unit, twelve seconds, vertical. The reel is drawn from the unit's own fields — nothing is typed twice, and nothing is invented.

`reel/unit-reel.html` is the whole reel. `reel/render.sh` turns it into frames and an mp4. This file is the judgement on top: what the reel may show, what it must never say, and how to tell it is right.

## 1. Where the numbers come from

Every value on screen is a field the pages already use (`data-live.js`): `code`, `unit_type`, `size`, `beds`, `baths`, `district`, `price`. Pass them to the page as query parameters, one reel per unit:

```
unit-reel.html?code=RT-512&typeAr=شقة&typeEn=APARTMENT&size=180&beds=3&baths=2&district=المعادي&price=8400000
```

If a field is empty on the unit, **the reel drops the line**. It never prints a dash, a zero or «غير محدد» on a video: a reel with one fewer spec reads better than a reel with a hole in it.

## 2. The four beats

| time | beat | what moves |
| --- | --- | --- |
| 0.0 – 2.2 | the mark and the code | the gold hairline draws, the code fades in |
| 2.2 – 5.2 | kinetic type: the unit type, then the size | one line at a time, 22–26px rise, `--e-settle` |
| 5.2 – 7.6 | the specs, then the place | 70ms apart, same rise, nothing else moves |
| 7.6 – 12.0 | the price lands once, the CTA follows | price scales 1.06 → 1 in 340ms, then it stays |

The price is on screen for the last four seconds and does not leave. `COPY.md` rule 5: the price is always visible.

## 3. The palette, taken from `DESIGN.md` and not chosen here

BASE `#061220` ground · SURFACE `#0F2033` panel · INK `#F2F7FC` text · MUTED `#93A8BF` labels · GOLD `#F0CE8B → #D8A94A` for the price, the CTA and the wordmark only.

Navy holds the space, white does the reading, gold does the money, one accent used small. One gold glow per frame, on the CTA. Two glows is the cheapest-looking thing this brand can do.

No fourth colour, no gradient outside the gold, no drop shadow on type, no outline type. The three families in `DESIGN.md` are the ceiling: Alexandria for the Arabic display, IBM Plex Sans Arabic for the Arabic body, Poppins for the Latin numerals and the wordmark.

## 4. What the reel may not say

- **No owner contact.** «للتواصل» through R-TECH only, exactly as on the site (`r-tech-app-flow`). No phone number on the reel, not his, not the owner's.
- **No claim the product cannot keep** (`COPY.md` rule 6): no «أول منصة», no «مضمون», no «حصري», no 24/7, no countdown, no scarcity.
- **No review promise** (`COPY.md` rule 7): the ownership review is internal, so it is not a badge on a video.
- **Zero commission is never alone.** If a reel says «بدون عمولة» it says «من المالك» in the same frame, or it says nothing.
- **No number the unit does not carry.** No "expected yield", no "best price in the compound", no price per metre unless the unit's own price and size are both there.

## 5. Render

```bash
cd reel
./render.sh stills                 # 4 frames, to judge the beats
./render.sh video 12 24            # frames + ffmpeg -> /tmp/rtech-reel/unit-reel.mp4
```

Needs `google-chrome` and `ffmpeg`. Each frame is captured at a fixed `t`, so a re-render is identical.

## 6. Check it before it goes out

1. Look at the four stills, not at the code. The Arabic must be shaped and connected; if it is not, the font failed to load and the whole reel is wrong.
2. Read the price out loud from the still: it is the one number a client is looking for.
3. Watch the whole mp4 once at phone size. If the last frame is the only one with the price, the beat is too late — the price belongs on screen by second 8.
4. `node scripts/security-check.mjs` must stay green: this reel is a repo asset and is not a published page (`_config.yml` excludes `reel/`).

## 7. Where the motion came from

The recipe shape — a fixed timeline, one move per beat, an explicit "avoid" list, a render script — is taken from the free Infology skills library (`infology-skills.pages.dev`, 104 motion and editing skills, Dec 2026). The styles that suit R-TECH are the restrained ones: kinetic type for the price, isometric build for a compound, route map for the area, UI cursor demo for the platform itself. The loud ones — liquid shapes, neon sign, paper theatre, particle text — are not this brand and are not to be used here.
