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

## Schema markup

Two JSON-LD blocks, and no more.

**On the home page, once:** `Organization` (name `ريتيك` and `R-TECH`, `url`, `logo`, `contactPoint` with the one number) plus `WebSite` (`name`, `url`). `sameAs` only for profiles that exist today. No `aggregateRating`, no `review`, no `foundingDate` and no `address` we do not hold: an empty or invented field is worse than a missing one.

**On a published unit page:** `RealEstateListing`, built from the row, with:

| Field | From |
| --- | --- |
| `identifier` | the unit code, `RT-104` |
| `url` | the page's own URL, never the home page |
| `name` | sector + area + size, the same words as the `h1` |
| `datePosted` | `published_at`, only when it exists |
| `about` | `Apartment` or `Residence`, with `numberOfRooms` and `floorSize` (`value` = `size_m2`, `unitCode` = `MTK`) |
| `offers` | `Offer` with `price`, `priceCurrency: EGP`, and `pricePeriod`-style wording kept in the visible page, not invented as a schema field |
| `address` | `PostalAddress` with `addressLocality` = the area name and `addressCountry: EG`. Nothing finer |
| `image` | the `property_media` rows, in their published order |

**Omitted, not faked.** No `streetAddress`, `district` or `compound`: the record holds what the owner typed, and a district is not an address. No `geo` (there are no coordinates). No `availability`: do not claim `InStock`, and a reserved or sold unit is not in the index anyway. No `priceValidUntil`, no `seller` or `brand` (that is the owner, and he is never named), no `aggregateRating`, no `review`, no award, no «verified» anything. The fee figures are not schema fields; do not invent an `Offer` for the commission.

**Only on real published units.** The sample inventory gets no JSON-LD at all. Structured data on sample units tells Google that invented prices are real offers, which is exactly what `rtech-data-rules` rule 4 forbids, and it is the fastest route to a manual action.

The block is generated from the same row the page renders, in the page's template, never typed by hand. Validate it (Rich Results test, and a JSON parse in the QA pass): a `script` block that fails to parse is silently ignored by every crawler and nobody notices for months.

## What not to do

- No keyword lists, no hidden text, no Arabic/Latin keyword pairs stuffed into a paragraph.
- No `noindex` on any page that should be found.
- No separate "SEO landing pages" for areas or sectors until there are real listings to show. An empty page for every area is worse than one good page.
- No analytics or tracking scripts (`rtech-security`).
