---
name: rtech-deploy
description: How R-TECH publishes to the live preview on GitHub Pages: which folder to touch, how to push, and how to verify the deploy by byte size and md5. Use before and after every publish.
---

# R-TECH deploy

## Where things live

- Repo: `github.com/moa302050-oss/rtech-eg`, branch `main`, GitHub Pages served from the repo root.
- Live preview: `https://moa302050-oss.github.io/rtech-eg/v5/`
- Working folder for the current build: **`v5/`** — `index.html` plus `img/` (11 WebP files).
- Earlier builds, published and left alone: `v2/` (`index.html`, `privacy.html`, `terms.html`) and `v4/` (`index.html`). They are history, not scratch space.
- The root `index.html` (plus `unit.html`, `listings.html`, `areas.html`, `owner.html`, `add.html`, `about.html`, `contact.html`, `feed.html`) is the **old v1 site**. It is live and it must not be touched. Its `index.html` is 3,177,490 bytes with MD5 `89d517dec9fa56025d3a7650bdeda0ef`; if that value ever changes, the v1 site was damaged — stop and restore it.

## Publish route

1. Edit only files inside `v5/`.
2. Confirm what changed before staging: `git status --short` should list `v5/...` paths and nothing at the root.
3. Stage narrowly, never `git add -A`: `git add v5/index.html` (add `v5/img/<file>` only when an image changed).
4. Commit with a plain message, e.g. `Update R-TECH preview page`.
5. `git push origin main`. Never force-push, never rebase a published branch, never delete or rename a v1, v2 or v4 file.
6. Wait for the Pages build, then verify (below). Pages can keep serving the previous file for a minute or two after the push — that is lag, not failure.

## Verification is by bytes, not by HTTP 200

A 200 proves nothing; the old file also returns 200. Always compare the live payload to the local one:

```bash
wc -c v5/index.html && md5sum v5/index.html
curl -sL https://moa302050-oss.github.io/rtech-eg/v5/index.html -o /tmp/live.html
wc -c /tmp/live.html && md5sum /tmp/live.html
```

The two sizes and two MD5s must match exactly. Repeat the live check every ~30 seconds for up to about five minutes. If it is still stale after that, look at the GitHub Actions run for that commit instead of pushing again.

Also check the phone width once per publish: at a 390px viewport the page must not scroll horizontally (`document.scrollWidth === 390`), and the footer must still carry the sample-data sentence.

Last verified publish: 12 December 2026, `v5/index.html` = 57,073 bytes, MD5 `acb39728851fff945ca94433c44ceb11`, and the live copy at `https://moa302050-oss.github.io/rtech-eg/v5/index.html` is byte-identical. Record the new values here after each publish.

## What not to do

- Do not publish to the repo root. Do not "clean up" the old pages.
- Do not commit anything that is not meant to be public: no keys, no `.env`, no access tokens, no owner documents or phone numbers in the HTML.
- Do not add a build step, a bundler or a dependency to publish a one-file page. It is a single HTML file on purpose.
- Do not push without telling the owner what is going live and getting his go-ahead for that publish.
