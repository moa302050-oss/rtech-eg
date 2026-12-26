---
name: rtech-search-journey
description: How a buyer or tenant finds a unit, what they see on the way, how the enquiry reaches the team on WhatsApp, and what has to be recorded for the platform to know what happened. Use for anything on the visitor side: search, filters, cards, the unit view, saves, sharing, the enquiry.
---

# R-TECH search journey

The visitor side is the half of the product that produces the data the business runs on: which unit was seen, which was asked about, which was viewed, which closed. Today the page produces none of it.

## The path

| # | Step | Where it happens today | What the visitor gets | What is recorded |
| --- | --- | --- | --- | --- |
| 1 | Arrive | the page | a headline, the fee promise, sample units | nothing |
| 2 | Choose a side | sale or rent | a filtered view | nothing |
| 3 | Narrow | area filter, sector filter | fewer units | nothing |
| 4 | Scan | unit cards | code, area, size, price, one photo | nothing |
| 5 | Judge | one unit, larger | the full unit with its review state and sample label | nothing |
| 6 | Keep | like, save, share | a device-local save, or a copied link | the visitor's own device only |
| 7 | Enquire | WhatsApp | a message with the unit code as its first line | nothing on the platform |
| 8 | View | a call arranged by the team | a viewing | nothing |
| 9 | Close | off the platform | a sale or a rent, and a fee on the buyer or tenant side | nothing |

Steps 7 to 9 are where the business is, and they leave no trace. That is the gap this file is about; `rtech-platform-gap` says what it takes to close it.

## What the visitor sees, and the rules around it

- **A unit card** carries the code, the area, the deal type, the size, the price and one photo. The code is never hidden: it is how the conversation starts.
- **A unit view** carries the review state and, while the inventory is sample, the sample label. It never carries the owner's name or number (`rtech-security`).
- **Price** is a number with its currency, and for rent it is monthly. Always visible, before any contact and without a login (his decision, 12 December 2026, `rtech-copy-rules`). Never a "starting from", never an average, never a comparison with another unit, never "call for price".
- **Like, save and share** are real actions with honest outcomes: they live on the visitor's device and the page says so. A save is not an account, and nothing syncs.
- **The enquiry** is a WhatsApp message with the code first. Nothing is submitted to a server, so no button may say «إرسال» alone (`rtech-whatsapp`).
- **Empty and failure states** follow `rtech-states`: say nothing matched, suggest the smallest fix, offer WhatsApp.
- **No promise of a viewing, a reply time, a reservation, or availability.** None of them exist.

## What the platform must record

Per visitor action, in the order it becomes possible:

| Record | Fields | Why |
| --- | --- | --- |
| enquiry | unit code, timestamp, channel (WhatsApp), the person's number, what they asked, who answered | the only proof a unit attracted interest, and the source of every later number |
| viewing | unit code, date, attended or no-show, who from the team | no-shows are the known operational cost, and the owner asks |
| close | unit code, side, agreed price, date | it is the fee record (`rtech-commercial-model`) |
| search demand | what was searched and found nothing: area, sector, budget band, date | the honest way to decide where to recruit owners next |

Rules for records:

- Nothing about a visitor is stored without the privacy page saying so first (`rtech-legal-pages`). Today it does not, because nothing is stored.
- A phone number collected in WhatsApp is personal data; it lives in the team's system, not in the repo, not in the page, not in a public payload.
- Aggregate search demand may be shown to the owner as counts. A single visitor's behaviour is not a product feature.

## What the visitor side does not do yet, and must not pretend to

- Search over real inventory. There is no database.
- Saved searches, alerts, or a "tell me when something matches".
- A map with real pins.
- Description search or AI matching. The shipped block is labelled «نسخة تجريبية» and there is no engine behind it.
- Viewing booking, calendar, confirmation, reminders.
- Any account, login, or cross-device save.
- Any fee, deposit or payment by the visitor on the platform.

## Open questions

- **Does a buyer or tenant need an account?** Cross-device saves, enquiry history and alerts all need one, and nothing recorded says he wants it. The alternative is a phone number per enquiry and no history.
- **Who answers WhatsApp as volume grows?** One number, one person today. Whether enquiries are routed, assigned or queued is undecided.
- **Is there a reply-time promise?** None may be published until someone can hold it.
- **Do viewings get scheduled in the product, or stay a WhatsApp arrangement?** The owner's Dec 7 flow says contact via the platform, not a booking engine.
- **Is a viewing confirmed by the team, by the owner, or by both?**
- **What happens to a saved unit that is sold?** Nothing defined; it should not silently disappear.

## Before you change this file

Read `rtech-whatsapp` (the exact enquiry message), `rtech-states` (empty, error and success), `rtech-copy-rules` (what may be claimed), `rtech-domain-model` (states a visitor may see), `rtech-commercial-model` (the fee the visitor may owe later), and `rtech-security` (personal data).
