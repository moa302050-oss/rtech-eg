# R-TECH — «من أول رسالة لحد الاستلام» poster

One 4:5 image (1080×1350) for WhatsApp: the reply to a client who asks «إيه ده؟».
Five numbered steps from the real R-TECH flow, navy and gold, Arabic with the English line under each label.

## Files

| file | what it is |
| --- | --- |
| `poster.html` | the poster itself. All layout, colour and copy live here. Edit text here, not in the PNG. |
| `logo-mark.png` | the live R-TECH mark, pulled from the site (`v13/img/logo-mark.png`). |
| `render.sh` | regenerates both PNGs (Chrome headless at 2×, then downscaled with Lanczos). |
| `poster-1080x1350.png` | the deliverable. |
| `preview-phone.html` / `preview-phone-750x1334.png` | the poster at phone width, to judge how it lands in a chat. |

## Regenerate

```bash
./render.sh          # needs google-chrome (or chromium) and ImageMagick 7
```

Chrome loads the fonts from Google Fonts (Alexandria, IBM Plex Sans Arabic), same as the live site, so the machine needs network the first time.

## Rules it follows

- Palette is the site's own: navy `#07101D`, card `#0F2033`/`#12253A`, gold `#D8A94A`, gold highlight `#F0CE8B`, cream `#F6F1E7`.
- Fonts: Alexandria (display, Arabic and Latin) and IBM Plex Sans Arabic (body), exactly as `v13/app.css`.
- One grid, one card shape, one rhythm: gold circle straddling the card edge on a single spine, title, English line, mock, then one short Arabic sentence behind a short gold rule.
- Copy is limited to facts he has stated: 0% commission from the owner, 1% on the buyer after closing, half a month on the tenant. No statistics, no dashboard numbers, no reviews.
- The WhatsApp bubble in step 1 reproduces the real prefill the app builds: `أستفسر عن الوحدة {code} — {type} {size} م² في {area}.` The sample unit (RT-237) is demo data from the public site, not a listing.
- CTA number is the one the live site uses for WhatsApp: 0109 269 4195.
