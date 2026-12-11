---
name: rtech-security
description: What may never enter the R-TECH repo or page, and how owner data and secrets are handled. Use before committing anything, adding a script, or touching owner or contact data.
---

# R-TECH security

The repo is public. Assume anything committed is readable by anyone, forever, including after a delete.

## Never commit

- API keys, tokens, SSH keys, `.env` files, credentials, database URLs.
- Owner documents: IDs, title deeds, contracts, receipts, powers of attorney.
- Owner names and phone numbers. The pipeline keeps them; the repo never does.
- Client lists, WhatsApp exports, screenshots of private chats.
- Any file whose purpose is "just for testing" that contains real data.

## Never put in the page

- An owner's phone number, in text, in an attribute, in JSON, in a comment.
- A private email address. The only contact detail on the site is `+20 109 269 4195`.
- Any tracking: no Google Analytics, no Meta pixel, no heatmap script, no session recorder. Today the page loads exactly one third-party resource, Google Fonts. Adding a second one needs the owner's explicit approval, because it is his visitors' data.
- Fingerprinting, device IDs, or anything stored beyond the two `localStorage` keys for likes and saves.

## Data handling

The owner's stated position is that the registered users' data is the company's most valuable asset and must be as hard to extract as practically possible. So: collect the minimum, keep it off the public web, never expose it through a client-side key, and never let a page read a database directly with a public credential.

If a backend arrives, it goes behind a server he controls, with the key on the server, and the page talks to it over HTTPS. No service-role key in the browser, ever.

## Scraping and other platforms

Do not scrape listings, prices or phone numbers from Right Choice, Aqarmap, Dubizzle, Nawy or any other platform, and do not bulk-message numbers taken from them. It breaks their terms, it gets a number banned, and it contradicts the "no brokers" position the brand is built on.

## If a secret leaks

1. Tell the owner immediately, in plain Arabic, what leaked and what it can be used for.
2. Rotate or revoke it at the source. Deleting the file or the commit does not help — the history is public.
3. Only then clean the history, and only if he wants that.

## Access

GitHub work happens on this repo under his account and his standing permission. Use a temporary key when a key is needed, and remove it from GitHub settings and from disk immediately after. Never leave a key in a checkout, a shell history, or a note in the repo.

## The rule of thumb

If you would not paste it into a public group chat, it does not go in this repo.
