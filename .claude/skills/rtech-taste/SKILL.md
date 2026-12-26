---
name: rtech-taste
description: The art-direction judgement the other R-TECH skills do not carry — the bar a section is held to, why a page reads as a template, how composition is chosen instead of improvised, and the Arabic copy shapes that give a model-written page away. Use before building or approving any new section, hero, card, panel or block, and whenever a page feels generic, flat or "AI-made".
---

# R-TECH taste

The rest of the pack says what R-TECH is allowed to look like. This one says whether what came out is any good.

It does not own a single value. Colours, type, geometry, depth and motion all live in `DESIGN.md`, and where this file and `DESIGN.md` disagree, `DESIGN.md` wins and this file gets corrected.

The judgement is adapted from `tasteskill` (github.com/Leonxlnx/taste-skill, MIT, © 2026 Leonxlnx), read in full and cut down to the part that applies to this site. What was left out, and why, is section 12.

## 1. The bar

A stranger on a phone, four seconds, one scroll:

1. Does he know what is sold and to whom? A rental and resale platform, units from the owner, no commission on the owner.
2. Did he see one hard fact? `0%` on the owner, or `1%` on the resale buyer after closing, or half a month from the tenant. A number, not an adjective.
3. Does it read as a company, or as a template with a company's name dropped in?

If the answer to 3 is "template", nothing else in this file matters until that is fixed. The failure is almost always one of these: a stock photograph, a stock phrase, a section that could belong to any business, or three cards where the page needed one paragraph.

## 2. One system

The page is one object, and the test is whether a new block looks like it was always there.

- One button pair, one card style, one radius (`--r`, 2px), one link look, one heading scale, one accent under 5% of a screen.
- Two boxes deep at most. A card inside a card inside a panel is a structure nobody asked for.
- A new section that needs a second card style, a second button or a third type size is wrong before it is styled. Cut the element, or use the one the page already has.
- Depth is the page's one flourish and it is already spent: the 3D stage. A second idea of that size on the same page makes both smaller.

`rtech-design-system` holds the exact values. This section is the reason they are not negotiable one rule at a time.

## 3. Every visual renders, never an empty ground

- A panel that exists to hold a picture has the picture. The areas map draws its pins and its area names at 390 before it is approved; a hairline outline with nothing in it is an empty ground with a border.
- A unit card with no photograph is not a card. Do not ship a placeholder frame and a caption promising a photo.
- A block that is a video, a feed or a 3D scene gets a real first frame. If the frame is not ready, the block is not ready.
- Nothing is checked at one width. 390 and 1440, and the page between them, because a block that fills a desktop collapses to nothing on a phone.

## 4. No caption under a visual

No label, note, credit, name, price or sentence under or on an image, a map or a render explaining what it is. A heading names the set; a sold unit's name and price sit inside the card's padding where they belong to the card.

Photograph licences go in an HTML comment beside the image, as `rtech-imagery` already requires, and never as a visible credit line.

## 5. Composition comes from a reason, not from taste-of-the-day

`DESIGN.md` §2 names six references, each for one stated reason: restraint, monumental type over photography, a warm near-black built from rules rather than fills, flat surfaces, the gap between reading size and monument size, and the quiet listing language.

When a new section needs a composition, take the shape from the reference whose reason fits the section, and write which one and why in the commit message. If none of the six fits, the section is a candidate for being cut before it is a candidate for a seventh reference, and a seventh reference is added to `DESIGN.md` §2 with its reason in the same commit.

What this replaces is the freehand pick: a new block composed from whatever felt right that afternoon is how a page ends up with five unrelated compositions stacked down it.

## 6. Copy judgement

`rtech-copy-rules` owns the voice and the banned claims. This section owns the shapes, which is where a page gives itself away.

- **A heading names a thing.** «الوحدات» ، «الرسوم» ، «المناطق» ، «إزاي بتتنشر». Not a mood, not a riddle, not a question, not a bare command.
- **A button is a verb and what happens next.** «ابعت الطلب على واتساب» is right. «اعرف أكتر» is not.
- **One fact, one wording.** `0%` ، `1%` ، `نصف شهر` appear in the hero, the fees block and the footer. They read identically in all three, character for character.
- **No invented specifics.** A number the owner did not give is banned, however plausible: no «٪٩٢ من العملاء» ، no «أكتر من ٣٠٠٠ وحدة» ، no «خلال ٤٨ ساعة». The sample units are labelled sample and stay labelled.
- **No figure strip.** Three or four numbers in a row over one-word labels is the most common model page shape. Each number belongs in the sentence it proves.
- **No two-fragment heading.** «وحدات جاهزة. أسعار واضحة.» once a page at most, and preferably never.
- **No contrast frame.** «مش بس … كمان» ، «مش مجرد …» ، «بدل ما …». State the fact alone.
- **No virtue words about R-TECH.** «بصراحة» ، «بصدق» ، «بكل شفافية» ، «بنشتغل بضمير». A page that says it is honest is not.
- **No process talk.** «هنا هتلاقي» ، «في الجدول ده» ، «زي ما شرحنا فوق». The page does not narrate itself.
- **No dry closer** on the end of a paragraph, and no sign-off in the footer. End on information.
- **No section template.** Kicker, claim, one-line lede, three cards, on every section, is the tell. The kicker row is the page's structure and stays; what has to differ is the body of each section.

## 7. What over-correction looks like

Rules breed their own uniform, and a page of nothing but rules reads as tight and dead.

| Rule applied | What it breeds | Counter |
| --- | --- | --- |
| no hype words | a page of flat, careful sentences | one fact in place of any adjective |
| short and punchy | a drumbeat of fragments | one sentence a section may run long |
| no three-card sections | everything in pairs | list as many items as there are |
| be specific | invented numbers | the owner's numbers, or a plainer line |
| no sign-off | every section ending mid-air | end on the next fact |
| vary the length | one huge and one tiny section on every page | length follows the material |

The check is not "does this page break a rule". It is "would the owner stop scrolling".

## 8. Never

- A stock person. No smiling agent, no handshake, no family with keys, no one pointing at a building. `rtech-imagery` already bans these; this is the same rule from the taste side, and it is the single fastest way to read as a template.
- A drawn lookalike of another company's logo, or another platform's interface passed off as R-TECH's.
- An invented review, quote, customer, count or award.
- A reference site's signature effect. The 3D stage is this build's own move; importing another site's scroll trick is copying, not taste.
- A caption under a visual (section 4).
- **Removing the sample-data label to make the page look more real.** The sources ban "sample" notes on a finished page. `DESIGN.md` §13.6 and `rtech-copy-rules` require the label, and they win. A page that hides its sample data is lying about the product, which is worse than looking unfinished.

## 9. The eyes pass

Before a section is reported as done:

1. Screenshot at 390 and at 1440.
2. Look at the image, not at the markup. Name out loud what is wrong with it: a heading wrapping badly, a photo cropped through a face, a price on a light patch of sky, a block with nothing in it, two sections that are the same shape.
3. Fix, and look again at the same two widths.
4. Compare it to the page around it, not to the reference. The question is whether this block belongs on this page.

A block that has not been looked at in an image has not been checked. `rtech-qa` step 3 says the same thing; this is where the judgement in that step comes from.

## 10. What was not taken, and why

- **The dealt palette and type library** (`library/palettes.json`, `type.json`, `start.mjs deal`). R-TECH has one palette and two families, chosen and shipped. A dealt palette would fight `DESIGN.md` on every value.
- **The kit itself** — 70 MB of assets, components, shaders and demo pages, plus `gate.mjs`, `consistency.mjs`, `shoot.mjs` and a headless Chrome pipeline. It assumes its own starter markup, its own class names and a build of its own; none of that fits a single self-contained HTML file with no build step.
- **One section per screen, every section one or two screens tall.** R-TECH's page is a continuous editorial with a sticky 3D stage; cutting it into screen-sized slides would break the camera, which is the brand.
- **"Nothing moves because the page scrolled."** That ban exists for template pages. The scroll-driven camera is the one deliberate exception, and `DESIGN.md` §5 owns it.
- **"A linked card lifts 2px."** `DESIGN.md` §8: a card changes its border and nothing else.
- **The stock-photo search pipeline and the `.example` contact rules.** R-TECH has a real WhatsApp number, real licensed photography and its own licensing rule in `rtech-imagery`.
- **The copy-lint script.** Its banned-word list is English. The Arabic equivalents are in section 6 and in `rtech-copy-rules`, and the countable ones are in `rtech-audit`.
