---
name: rtech-qa
description: The pre-publish checklist for R-TECH, with the commands and the exact things to look at. Use before every commit that touches v13/ (or v14/) and before reporting a change as done.
---

# R-TECH QA

Run this in order. A change is not done until every line passes.

## 1. The audit script

```bash
md5sum v13/index.html v13/app.css v13/app.js   # then compare against the live copies with ?cb=$RANDOM
# the audit script is v5-only and gives false FAILs on v13 — see rtech-audit
```

It checks the palette, banned phrases, emoji, the fee lines, the sample-data sentence, every in-page anchor, every local link, the meta tags, RTL and the file size. Exit code 1 means at least one rule in this pack is broken. Fix it before going further. It reports known open gaps separately as `OPEN`, which are allowed to fail.

## 2. Phone width

At a 390px viewport: `document.documentElement.scrollWidth === 390`. No horizontal scrollbar, no clipped heading, no card wider than the screen. Check the footer and the rail at the same time.

## 3. Look at it

Take a screenshot of the first screen and of the section you touched, and look at the image. Do not trust that the markup is right because it validates. If a heading wraps badly, an image is cropped through a face, or a price sits on a light patch of photo, it is not done.

## 4. Motion

Force `prefers-reduced-motion: reduce` in devtools and reload: everything must be visible, nothing must animate. Then reload normally and confirm the reveal does not hide content that is already in view on load.

## 5. Links

Click every nav item, the brand, the sector tiles, the three gates, the search button, one unit card, the tab bar and the «عرض الكل» link. Every one of them must land on a page that exists in `v13/`, in the right state. v13 is nine files, so a link to a file that is not in the same commit is a 404 on the live site.

## 6. Terms and privacy

Before any public lead capture, `v13/` must link the terms and the privacy page, and both must describe what the site now collects (`rtech-legal-pages`, "The launch gate"). Today it links neither, so no campaign and no paid traffic may point at it until they exist.

## 7. Console

No errors, no 404s for fonts or images. A failing image that is silently removed by the handler is still a 404 in the network tab — check it.

## 8. Copy

Read the changed text out loud. Egyptian Arabic, no banned phrase, no claim the product cannot do, sample label still attached to anything sample.

## 9. Publish and verify

Only after 1–7: publish per `rtech-deploy`, then compare byte size and MD5 of the live file against the local one. Record the new values in `rtech-deploy`.

## 11. CSS cleanup and layout shift

Run both before step 9 on any commit that touches CSS.

**Cleanup.** Four checks, and each one is a defect, not a preference:

- **Duplicate rules**: the same selector declared twice in one file, or once in `app.css` and again in a page's inline style. The second one wins and nobody knows which is live.
- **Unused selectors**: a selector in the CSS that matches nothing in the DOM of any page in the current folder. Check every page in the version, not only the one you touched, or you delete a rule the next page needs.
- **`!important`**: zero in any rule you wrote. An existing one gets a comment saying what it is fighting, or it goes.
- **Magic numbers**: a length that is not on the `DESIGN.md` ladder, a colour literal that is not a token, a `z-index` above the documented stack (`rtech-design-system`).

Cleanup is its own commit and it changes no pixel. Prove it: a screenshot at 390 and at 900 before and after, and the MD5 of the page when the CSS is inline.

**Layout shift.** Run the CLS check from `rtech-performance` on the page you touched, at Fast 3G with the cache disabled, and put the number in the report. The budget is 0.05; anything above it means a slot was not reserved.

## 10. Report

Tell the owner in Arabic what changed, in five lines or fewer, per `rtech-change-report`. If any step above was skipped, say which one.
