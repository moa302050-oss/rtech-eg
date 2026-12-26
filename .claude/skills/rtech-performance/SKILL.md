---
name: rtech-performance
description: The R-TECH mobile performance budget and the techniques that keep the page fast on an Egyptian phone connection. Use before adding images, scripts, fonts, blur or animation.
---

# R-TECH performance

The audience opens the site on a mid-range Android over 4G in Egypt. Every decision is measured against that, not against a desktop with fibre.

## Budget

| Thing | Limit |
| --- | --- |
| `v5/index.html` itself | small: it is 57 KB today, and it must not become an image carrier again |
| `v5/img/` | the real weight of the page; one card image is the budget unit, not the HTML file |
| External requests | 1 stylesheet from Google Fonts (Amiri + IBM Plex Sans Arabic), nothing else |
| Scripts | inline only, no libraries, no `src=` |
| Fonts | the two families already loaded, with `display=swap` and the existing `preconnect` |
| Blurred layers on screen at once | 4 or fewer |
| Longest animation | 1.6s, and only ambient drift |

If a change pushes the file past the budget, the change is wrong, not the budget.

## Techniques already in place — keep them

- One file: all CSS in a single `<style>`, all JS inline at the end of the body.
- Images as WebP files in `v5/img/`, sized for the slot they sit in.
- `loading="lazy"` and explicit `width`/`height` on below-the-fold `<img>`.
- `IntersectionObserver` for reveals and counters instead of scroll math.
- One `requestAnimationFrame` per frame behind a `tick` flag, `{passive:true}` on scroll.
- `transform` and `opacity` only; `translate3d` for anything that moves.
- `will-change` is not used and should not be sprinkled in.

## What costs the most, in order

1. **Images.** One 400KB photo undoes every other optimisation. Compress, resize, and check the encoded size of the data URI.
2. **`backdrop-filter`.** Beautiful and expensive. The page uses 6px for chips, 8–11px for panels, 14–16px for hero glass. Never stack several blurred layers, and never animate the blur radius.
3. **Web fonts.** Two families, five weights requested in the Google Fonts URL. Do not add a third family or extra weights for one heading.
4. **Long transitions on large elements.** A full-bleed image scaling for 1.1s is fine; five of them at once is not.

## Before you call it done

- Load the page with the network throttled to Fast 3G in devtools and confirm the hero text is readable before the images finish.
- Check that no layout shifts when the fonts land: headings use `font-family` stacks with the same fallback metrics, and the hero h1 sits in an `overflow:hidden` line box.
- Confirm `document.querySelectorAll('img').length` did not grow with images that have no `loading="lazy"`.
- If you added a `<script src>` or a CDN, remove it. There is no build step and no dependency policy that allows one.
