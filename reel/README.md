# R-TECH — unit reel

One unit, twelve seconds, vertical (1080×1920). Navy ground, white reading, gold on the price and the one button — the palette in `DESIGN.md`, nothing added.

The reel is a template, not a video for one unit: every value comes from the unit's own fields, so a new unit is a new set of query parameters, not a new design.

## Files

| file | what it is |
| --- | --- |
| `unit-reel.html` | the reel. Layout, colour, copy and the four beats live here. `render(t)` draws the frame at second `t`. |
| `render.sh` | `./render.sh stills` for four frames, `./render.sh video 12 24` for the mp4. Chrome headless + ffmpeg. |

The skill that governs it — what it may show, what it may never say, and how to check it — is `.claude/skills/rtech-unit-reel/SKILL.md`.

## One unit

```
unit-reel.html?code=RT-401&typeAr=فيلا مستقلة&typeEn=STANDALONE VILLA&size=450&beds=5&baths=4&district=التجمع الأول&price=12500000
```

A field the unit does not have is left out of the reel, never printed empty.

## Regenerate

```bash
./render.sh stills
./render.sh video 12 24     # /tmp/rtech-reel/unit-reel.mp4
```

Needs `google-chrome` (or chromium) and `ffmpeg`. Frames are captured at a fixed `t`, so the same command gives the same video.

`reel/` is excluded from the published site in `_config.yml`: this is a production tool for making videos, not a page on r-techeg.
