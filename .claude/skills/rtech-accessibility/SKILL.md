---
name: rtech-accessibility
description: Accessibility and Arabic RTL rules for the R-TECH page: landmarks, focus, dialogs, contrast, reduced motion and screen-reader behaviour. Use when adding markup, a dialog, a form or an interactive control.
---

# R-TECH accessibility

The page is Arabic RTL for a phone-first audience. These are the rules it already follows; new work keeps them.

## Document and landmarks

- `<html lang="ar" dir="rtl">`.
- One `<h1>`, then `<h2>` per section, then `<h3>` inside. Never skip a level to get a size — sizes come from the type scale.
- `<header class="top">`, `<main id="main">`, `<footer>`, and `<nav aria-label="التنقل الرئيسي">`.
- Every `<section>` carries `aria-labelledby` pointing at its own heading id.
- The skip link is the first focusable element: `<a class="sr" href="#main">تخطَّ إلى المحتوى</a>`.

## Focus

`:focus-visible` is a 2px gold outline with 3px offset, defined once. Never remove it and never replace it with a shadow-only style. Hover-only affordances are a bug: anything that reveals on hover also reveals on `:focus-within` (the unit cards already do).

## Dialogs

`role="dialog"`, `aria-modal="true"`, `aria-labelledby` on the title. On open: move focus to the first field (`focus({preventScroll:true})`), lock page scroll. On close: return focus to the element that opened it, unlock scroll. Escape closes. A click on the backdrop closes. Every close control is a real `<button>` with `aria-label="إغلاق"`.

## Interactive elements

Real `<button>` or `<a>`, never a `div` with a click handler. Icon-only buttons carry an `aria-label` in Arabic that names the unit, e.g. «حفظ الوحدة RT-101 على الجهاز». Toggle buttons carry `aria-pressed`. The reel's image tabs use `role="tablist"` with `aria-selected`.

## Forms

A visible `<label>` for every field — a placeholder is not a label. Inputs use `autocomplete` (`name`, `tel`) and `inputmode` (`tel`, `numeric`). Errors appear in a real text block with a specific sentence («اكتب الاسم ورقم هاتف صحيح قبل الإرسال.»), not an `alert()`. Results that change after an action are announced: the description-search output is `aria-live="polite"`, the toast is `role="status"`.

## Motion

`prefers-reduced-motion: reduce` must produce a fully static, fully visible page. The reveal classes set `opacity:0`, so every animated block needs its explicit reset inside that media query. Test it by forcing the media feature in devtools, not by reading the CSS.

## Language mixing

Arabic is the document language. Inline Latin runs — prices, codes, English labels — get `direction:ltr` and `unicode-bidi:isolate` so a screen reader and the bidi algorithm both keep them intact. The `.en` class already does this.

## Alt text

Every `<img>` carries `alt`. On a unit photo the alt says what the photo shows and which unit it is, in Arabic: «صالة وحدة RT-104 في التجمع الأول». The shape is «<what the photo shows> وحدة <code> في <area>», and when the room is not identifiable, the sector does the work: «شقة وحدة RT-104 في التجمع الأول».

What a unit photo's alt must not carry:

- The owner's name, or any number (`rtech-security`).
- A claim: «موثقة», «مراجعة», «مضمونة», «صورة احترافية». The review is never a promise (`COPY.md` rule 7).
- The price or the size. Both are already text in the same card or the same link, and a screen reader would read them twice.
- «صورة لـ» as a filler opening, English, or a keyword list (`rtech-seo-social`).

Decorative images take `alt=""` and nothing else: icons drawn with `<img>`, the mascot, dividers, the diagonal hatch that replaces a failed photo. An icon-only button keeps its `aria-label` on the button and its image `alt=""`, never the same words twice.

The gallery on the unit page names the room and the code on every image. When the owner's photos are unnamed, number them: «صورة ٢ من ٥ لوحدة RT-104». A card thumbnail may take `alt=""` when the card's own text inside the same link already names the unit and the price, which is what the assistant's mini cards do; the main image on the unit page may not.

Two limits: 125 characters, and no full stop. The alt is a label, not copy. In the record, the field is `property_media.alt_ar`, written by the reviewer at publish time, never by the owner and never by the model (`rtech-ai-agent`).

## Contrast and size

Measured on the shipped palette: `--tx` `#FAF8F4` on `--bg` `#08090B` is 18.8:1, headline white `#FFFDF8` is 19.6:1, `--mut` `#918E88` is 6.1:1, the sand accent `#E7C9A5` is 12.6:1, and `--mut2` `#6C6964` is 3.6:1 so it is limited to uppercase Latin micro labels and never carries Arabic or running text. Body copy is `--tx` at 15.5px. Never put `--mut` text over photography without the scrim; the hero plate is deliberately darkened so type sits on it without one.
