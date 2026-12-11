---
name: rtech-seo-social
description: Title, description, Open Graph and sharing rules for R-TECH pages. Use when creating a page or changing the head of an existing one.
---

# R-TECH SEO and social

## Title

Pattern: `ريتيك | ` then the promise, in Egyptian Arabic, under ~60 characters where possible.

Shipped home title: `ريتيك | وحدات من أصحابها مباشرة، بدون عمولة على المالك`

Subpages follow the same shape: `ريتيك | الوحدات`, `ريتيك | وحدة RT-101`.

## Description

One or two sentences, Arabic, no keyword stuffing, no claim beyond `rtech-copy-rules`. It is read by a human in a search result, so it says what the page is and what makes it different — the owner pays nothing.

## Open Graph

Every page carries:

```
og:type=website
og:site_name=ريتيك · R-Tech
og:title, og:description, og:url
og:image=https://moa302050-oss.github.io/rtech-eg/og.jpg  (1200×800)
og:image:alt
twitter:card=summary_large_image
theme-color=#08090B
```

`og:url` must be the page's own URL, not the home page. A subpage that shares as the home page is a broken share.

## The image

`og.jpg` at the repo root is the brand card: logo and the two letters, 1200×800. Do not replace it with a unit photo — the share card must not look like a specific listing, and the units are sample data.

## Headings

One `<h1>` per page, and it is the actual headline, not the brand name. The brand lives in the header, the title tag and the OG data.

## What not to do

- No keyword lists, no hidden text, no Arabic/Latin keyword pairs stuffed into a paragraph.
- No `noindex` on any page that should be found.
- No separate "SEO landing pages" for areas or sectors until there are real listings to show. An empty page for every area is worse than one good page.
- No analytics or tracking scripts (`rtech-security`).
