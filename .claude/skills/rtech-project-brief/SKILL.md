---
name: rtech-project-brief
description: What R-TECH is, who owns it, what is real versus sample today, and the order work should be done in. Use at the start of any session or whenever a request needs context about the business.
---

# R-TECH project brief

## The business

R-TECH (ريتيك) is an Egyptian property platform owned by Mohamed Ahmed. It connects a buyer or tenant straight to the unit owner, with no broker in between. Three things are sold:

- **Resale (بيع)** — units sold by owners, ready to move.
- **Rent (إيجار)** — residential, commercial, administrative, medical, hotel, coastal, industrial, land.
- **Finishing (تشطيبات)** — units finished on instalments, arranged with partner companies.

The owner pays nothing: 0% commission, no listing fee. The money comes from the other side only, and only after the deal closes — 1% from a resale buyer, half a month's rent from a tenant. That single fact is the whole brand. Every claim on the site is judged against it.

Nine areas today: العاصمة الإدارية، مستقبل سيتي، القاهرة الجديدة، الشيخ زايد، 6 أكتوبر، الساحل الشمالي، العين السخنة، العبور، الشروق.

## What exists today

- A single-file Arabic site at `v2/index.html`, published on GitHub Pages at `https://moa302050-oss.github.io/rtech-eg/v2/`. It is a **preview**, not a launched product.
- No backend, no accounts, no database, no real listings, no AI engine. Likes and saves live in the browser's localStorage.
- 78 sample units (RT-101 to RT-178) with sample prices and sample photos, labelled as sample in the footer.
- Every real conversation starts and ends on WhatsApp: `+20 109 269 4195`.

## The owner

Mohamed is not a developer. He judges work visually, in Egyptian Arabic, and he has rejected clean-but-plain design before. He wants to be shown the result, not walked through the steps. He owns the final visual decision — build to his taste, then let him correct it.

He has been burned by promises before. Never tell him something works before you have seen it work. If it is unverified, say it is unverified.

## Order of work

1. Nothing may break the live `/v2/` page while he is using it as his demo.
2. Claims must match what the product can actually do (see `rtech-copy-rules`).
3. Then the honest open items: the motion system is only partly unified, `unit.html` and `listings.html` do not exist inside `/v2/`, and there is no backend.
4. Only after that, new features.

## What not to do

Do not invent a slogan, a competitor comparison, a statistic or a market claim. Do not rename the product. Do not promise a launch date, a review time, or a number of units. Do not turn R-TECH into a generic real-estate template — it has a specific identity and a specific promise, and both are the owner's.
