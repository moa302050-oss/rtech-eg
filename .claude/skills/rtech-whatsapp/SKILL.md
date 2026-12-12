---
name: rtech-whatsapp
description: The R-TECH WhatsApp handoff: the single number, the exact message each surface builds, and the rules for not exposing contact details. Use whenever a button, form or link is meant to start a conversation.
---

# R-TECH WhatsApp handoff

## The only channel

`+20 109 269 4195` — `wa.me/201092694195`. There is no contact form that emails, no CRM, no chat widget. Everything a visitor can do ends in a WhatsApp message with the context already written.

## Message templates — keep them exact

**Unit inquiry** (from a card, the property modal or the map card):

```
أستفسر عن الوحدة RT-101
```

Built by `waLink(code)`, with `encodeURIComponent` on the text. The code comes first, always, so whoever answers knows the unit before reading the rest.

**Owner submission** (from `#ownerModal`): one line per field, in this order — الاسم، رقم الهاتف، نوع العملية، المنطقة، نوع العقار، السعر المطلوب، تفاصيل الوحدة. Empty optional fields are dropped, not printed as blanks.

**Finishing request** (from `#finishing`): الاسم، الموبايل، الوحدة أو المساحة، مستوى التشطيب، الميزانية التقريبية، مدة التقسيط، موعد البدء.

**General** (contact block): the visitor writes freely; the button only opens the thread.

## Rules

- The unit code appears in the first line of any message about a unit. No exceptions.
- No phone numbers of owners, ever, anywhere in the page, the markup or the data.
- The button copy says what happens: «ابعت الطلب على واتساب», «إرسال للمراجعة على واتساب», «تواصل بخصوص الوحدة». Never «إرسال» alone, because it implies a server received it.
- Every form that opens WhatsApp also shows a fallback: a `.mok` block that says the window opened with the message, plus a plain link (`#ownerFallback`, `#finFallback`) for the browser that blocked it.
- `target="_blank" rel="noopener"` on the link.
- In `v2/` the number has a fallback to `contact.html`, which does not exist there; in `v5/` `waLink` has no fallback at all. Either way a missing number is a bug, not a fallback.
- No automated or bulk messaging, no numbers collected from other platforms, no "we will contact you" language that implies a list.

## What the conversation is for

Qualifying the unit or the request, then moving it to the pipeline (`rtech-owner-pipeline`) or to the owner. It is not a sales script: answer the question, confirm the code, and do not promise a viewing time, a price, or a discount.

## Tone in the thread

Egyptian Arabic, short sentences, one question at a time. No emoji, no voice notes unless the other person sends one first, no "دلوقتي حالًا" pressure.
