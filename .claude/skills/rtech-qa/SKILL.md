---
name: rtech-qa
description: The pre-publish checklist for R-TECH, with the commands and the exact things to look at. Use before every commit that touches v5/ and before reporting a change as done.
---

# R-TECH QA

Run this in order. A change is not done until every line passes.

## 1. The audit script

```bash
node .claude/skills/rtech-audit/scripts/audit.mjs v5/index.html
```

It checks the palette, banned phrases, emoji, the fee lines, the sample-data sentence, every in-page anchor, every local link, the meta tags, RTL and the file size. Exit code 1 means at least one rule in this pack is broken. Fix it before going further. It reports known open gaps separately as `OPEN`, which are allowed to fail.

## 2. Phone width

At a 390px viewport: `document.documentElement.scrollWidth === 390`. No horizontal scrollbar, no clipped heading, no card wider than the screen. Check the footer and the rail at the same time.

## 3. Look at it

Take a screenshot of the first screen and of the section you touched, and look at the image. Do not trust that the markup is right because it validates. If a heading wraps badly, an image is cropped through a face, or a price sits on a light patch of photo, it is not done.

## 4. Motion

Force `prefers-reduced-motion: reduce` in devtools and reload: everything must be visible, nothing must animate. Then reload normally and confirm the reveal does not hide content that is already in view on load.

## 5. Links

Click every nav item, the brand, both hero buttons, the fee link, the footer links, and one unit card. Every one of them must land on the page, in the right section. `v5/` has no local `.html` links at all today, so the audit reports zero `OPEN`. The moment you add a link to a file, that file has to exist in the same commit.

## 6. Terms and privacy

Before any public lead capture, `v5/` must link the terms and the privacy page, and both must describe what the page now collects (`rtech-legal-pages`, "The launch gate"). Today it links neither, so no campaign and no paid traffic may point at it until they exist.

## 7. Console

No errors, no 404s for fonts or images. A failing image that is silently removed by the handler is still a 404 in the network tab — check it.

## 8. Copy

Read the changed text out loud. Egyptian Arabic, no banned phrase, no claim the product cannot do, sample label still attached to anything sample.

## 9. Publish and verify

Only after 1–7: publish per `rtech-deploy`, then compare byte size and MD5 of the live file against the local one. Record the new values in `rtech-deploy`.

## 10. Report

Tell the owner in Arabic what changed, in five lines or fewer, per `rtech-change-report`. If any step above was skipped, say which one.
