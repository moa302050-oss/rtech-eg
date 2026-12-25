---
name: rtech-audit
description: An executable check that the old single-file v5 page still obeys the R-TECH rules — palette, banned phrases, fee lines, anchors, links, meta and size. It is written for v5 and does NOT work on v13 (nine files, external CSS, different token names). Use it only on v5; the gate for v13 is the rtech-qa checklist plus the md5 check in rtech-deploy.
---

# R-TECH audit

The rules in this pack are checkable, so they are checked by a script instead of by memory.

## Run it

```bash
node .claude/skills/rtech-audit/scripts/audit.mjs v5/index.html
```

Zero dependencies, Node 18+. The path argument is optional and defaults to `v5/index.html`. Point it at another page (`v5/unit.html`) and it applies the same rules. Result on 12 December 2026, the last v5 build: 16 passed, 0 failed, 0 open, 2 notes.

**On `v13/index.html` it reports 9 passed and 8 failed, and four of those failures are wrong**: it demands a single `<style>` block inside the file, it reads token names v13 does not define (so it prints an invented palette), and it treats the nav to `map.html` as leaving the page. Do not "fix" v13 to satisfy this script. It needs rewriting against the nine-file build before it can gate anything again.

## How to read the output

Three groups:

- **PASS** — the rule holds.
- **FAIL** — the page breaks a hard rule: a fee figure, the sample-data sentence, an anchor, a link, the head, RTL, the WhatsApp number, the size budget, a banned phrase. Exit code is 1. Fix it before committing.
- **OPEN** — a known gap allowed to exist today: the missing `listings.html` and `unit.html` links, and `contact.html` behind the dead `waLink` fallback. It must not grow.
- **NOTE** — an observation about the look, not a rule: a palette value that has changed, a blue-tinted gradient, an emoji. The design direction is the owner's, so these never block a publish; read them and decide.

## What it checks

1. The current palette hexes are still present in the style block (a NOTE if they changed — the look is his to change).
2. Blue-dominant dark colours in gradients (a NOTE: `#14304B` and `#16344F` are shipped today).
3. Emoji in the markup (a NOTE).
4. Banned phrases are absent: ضمان، مضمون، أول منصة، الأولى في مصر، حصري، موثّق.
5. The three fee figures and the "half a month" line are present.
6. The footer sample-data sentence is present, word for word.
7. The description-search demo label «دي واجهة تجريبية» is present.
8. Every in-page `#anchor` resolves to an element id.
9. Every local `.html` link exists in the same folder (missing ones land in OPEN if they are the two known gaps, FAIL otherwise).
10. Every nav link is an in-page anchor.
11. `<html lang="ar" dir="rtl">`, a `<title>`, a meta description, `og:title`, `og:image` and `theme-color` are present.
12. One `<style>` block and no `<script src>`.
13. The WhatsApp number is present.
14. The file is under the size budget.

## When the rules change

The script is part of the pack, not a separate tool. If a rule in another skill changes, change the matching check in `scripts/audit.mjs` in the same commit, or the audit will start lying.

## When it fails and you disagree

Do not edit the check to make it pass. Either fix the page, or fix the rule in the skill and in the script together, and tell the owner why the rule changed.
