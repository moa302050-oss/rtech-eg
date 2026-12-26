---
name: rtech-change-report
description: How to report a change back to the R-TECH owner in Arabic, without jargon, so he can decide in one read. Use after every change, before handing anything over.
---

# R-TECH change report

He is not a developer and he is busy. The report is read on a phone, in one glance, between other things.

## Shape

Five lines, in this order, in Egyptian Arabic:

1. **إيه اللي اتغير** — one sentence, what a visitor would notice.
2. **فين** — the section or the page, by name, not by selector.
3. **تشوف إيه** — the one thing to look at or try, with the link.
4. **لسه مفتوح** — what is still missing or unverified, if anything.
5. **النسخة دي فين** — live, or local only.

## Rules

- No jargon. Not "commit", "deploy", "build", "merge", "cache". Say «رفعت النسخة» and «اللينك».
- The link goes on its own line, complete, so it is tappable.
- Never claim something works before you have seen it work. If you did not test it on a phone, say «مجربتهاش على الموبايل».
- If a decision is his, ask it as one question with the options, not as a paragraph of context.
- If something broke and was fixed, say both — «كسرت كذا ورجعته» beats silence if he saw it.
- No praise of the work, no summary of your process, no list of files.

## Example

```
اتغيرت طريقة عرض السعر في كارت الوحدة، بقى أوضح.

فين: قسم الوحدات في الصفحة الرئيسية.
تشوف إيه: افتح اللينك وشوف أول ٣ كروت.
لسه مفتوح: صفحة الوحدة نفسها مش موجودة، فزرار «صفحة الوحدة» لسه مش شغال.
النسخة دي: على اللينك.

https://moa302050-oss.github.io/rtech-eg/v13/
```

## What not to send

- A changelog of files.
- Screenshots of a terminal.
- English error text.
- "Done" alone, with no link and no way to check.
