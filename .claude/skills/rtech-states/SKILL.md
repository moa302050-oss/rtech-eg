---
name: rtech-states
description: How R-TECH renders empty, error, loading, success and validation states. Use when building any interaction that can fail, return nothing, or need feedback.
---

# R-TECH states

Every state has a designed answer. Never leave the browser's default, never show a raw error, never a bare spinner.

## Empty result

The description search already sets the pattern:

```
مفيش مطابقة
مفيش وحدة في العينة الحالية تطابق الوصف ده. جرّب تشيل شرط أو تغيّره، أو كلّمنا على واتساب نقولك أول ما تنزل وحدة زيها.
```

Empty states always do three things: say plainly that nothing matched, suggest the smallest fix (drop a condition, widen the budget), and offer the WhatsApp path. They never blame the user and never say "no results found" in English.

## Image failure

When a unit image fails, the shipped handler removes the `<img>` and paints a diagonal hatch on the card (`repeating-linear-gradient(135deg,#18222D 0 12px,#121B26 12px 13px)`). The card keeps its code, price and actions. Never show a broken-image icon or an empty grey box.

## Form validation

- The message is one sentence, specific, and in the same voice: «اكتب الاسم ورقم هاتف صحيح قبل الإرسال.»
- It appears in a `.merr` block below the form, with `.on` to show it. Not an `alert()`, not a toast, not a red border alone.
- The field that failed is the one named in the sentence. Do not list every rule.
- Validation happens on submit, not on every keystroke.

## Success

The `.mok` block: what happened, what to do next, and the fallback link.

```
فتحنا واتساب برسالة فيها طلبك، ابعتها وهنرد عليك. لو النافذة مفتحتش، اضغط هنا.
```

Success never says "sent" or "received" — nothing was sent to a server. It says the message was prepared and the window opened.

## Transient feedback

`toast(msg)` — one at a time, `role="status"`, 2400ms, bottom centre, never blocking. Used for like, save and share outcomes. Wording is past tense and short: «اتحفظت على جهازك», «شيلناها من المحفوظ», «اتنسخ رابط الوحدة».

## Loading

There is no backend today, so there is no loading state and none should be invented. When a backend arrives, use a skeleton block in the same aspect ratio as the content it replaces, never a spinner, and never a full-page overlay.

## Disabled and unavailable

If something is not built yet, do not render it disabled and grey. Either leave it out, or render it with its demo label («نسخة تجريبية»). A greyed-out button tells the visitor the product is broken; a labelled demo tells them the truth.

## Offline

Nothing is cached deliberately and there is no service worker. If the page fails to load, the browser's own error is acceptable — do not add a custom offline screen for a static file.
