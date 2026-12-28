---
name: rtech-ai-coding-rules
description: 22 working rules for every coding agent in this repo — AI-written code, permissions, queries and git — each one an action to take, taken from Usama Elgendy's technical videos (6 Oct – 28 Dec 2026). Read before writing, reviewing, committing or pushing code.
---

# R-TECH — the 22 coding rules

Source: 51 videos on facebook.com/usamaaelgendy, 6 Oct – 28 Dec 2026; the 16 that touch this repo plus the ones that carry a principle. These are not advice. Each line below is one thing an agent either does or refuses to do in `rtech-eg`, for every harness that reads this repo (Claude Code, Codex, DeepSeek Harness, Antigravity).

Where a rule meets our own files, the file is named so the rule can be checked instead of remembered.

## أ) الـ AI في الكود

1. **Run `/init` first in an unfamiliar folder.** Let the agent read the structure and the packages and write them down once, instead of re-explaining the repo every session. In this repo the answer is `AGENTS.md` plus the skills list — read them, don't restate them.

2. **Check the package versions the AI writes.** A model invents a version that does not exist and silently rolls back; the install line is the proof. Before committing a dependency change, run the install and read its output for `ETARGET`, `notarget` or a version that moved.

3. **Fix the small mistake now, or the AI copies it forever.** A model does not refactor on its own; it repeats the pattern it finds. When you see a wrong pattern in a file you are touching, fix that file in the same commit and say so in the commit message.

4. **Build what was asked and nothing else.** No extra screen, no extra field, no "while I was there" feature. If a request looks incomplete, ask one question and stop; do not fill the gap with a guess. A new page also needs its skill (`rtech-new-page`) — that is the only addition allowed without a second ask.

5. **Review every query before it ships.** "Correct" code can fire a thousand requests to render a thousand rows. For a list: one query, `select` naming only the columns the screen shows (as `live/lib/properties.js` already does), and no query inside a `map`. A query added inside a loop is a rejected change.

6. **Compiling, passing tests and loading are not proof.** Open the page and look at it with real data at 390px and 1356px, in Arabic, before saying it works — the same bar `AGENTS.md` sets. A green build with an empty list is a bug, not a result.

7. **Never commit code you cannot explain line by line.** If a diff came from an agent and you cannot say what each part does and why, revert it or rewrite it. Reviewing your own diff before `git add` is the step, not an option.

## ب) الأمان والصلاحيات

8. **A hidden page or button is not protection.** The server refuses the write, or there is no protection. In this repo that means the RLS policy in `backend/supabase/migrations/` decides who may write, never a missing link, a `hidden` attribute or a role check in the page. Adding a screen without its policy is an unfinished change.

9. **Storage has its own RLS: each user writes only inside his own folder.** The bucket policy must compare the object path's first segment to `auth.uid()`, for insert, update and delete. Today `property-media` carries only a staff-wide policy — an owner cannot upload at all, and the per-folder rule is not written yet. Do not open the bucket to `authenticated` to fix that; write the folder-scoped policy.

10. **A media link that carries a token is public to whoever holds the link.** Unit photos are public by design; a contract, an ID, a licence or any document never goes in the same bucket. `property-media` is limited to `image/jpeg`, `image/png`, `image/webp`, `image/avif` and that whitelist is the guard — never widen it to `application/pdf` to "make it easier".

11. **`.env` belongs in `.gitignore` before the first commit.** This repo is public and its `.gitignore` currently holds only `backups/`. Any file that can carry a key — `.env`, `.env.local`, `*.pem`, `*.key` — goes into `.gitignore` in the same commit that introduces it, and a key that was ever pushed is rotated, not deleted.

## ج) البيانات والاستعلامات

12. **Paginate with keyset, never with `offset`.** A new row at the top shifts every page and the reader sees the same unit twice. Order by `(published_at desc, id)` and ask for "after this row", not "skip N". `live/lib/properties.js` currently reads `limit(1000)` with no paging at all — when the list grows, that is the shape to replace, not to extend.

13. **Search runs on the server.** Client-side filtering of a page of rows shows an empty result for a unit that exists, and it cannot see rows it never loaded. A search box becomes a query against the database (or an RPC), with the filter named in the URL so the result can be shared.

14. **Timestamps come from the server.** `created_at` and `updated_at` are column defaults and triggers, never a value the browser sends — a client can set its clock back. No insert path may pass `created_at` in from the form.

15. **One row per thing, joined by id.** Do not copy a parent's rows into every child record; a unit lives in `properties` and points at its owner, it is not duplicated inside a profile.

16. **Areas and sectors live in the database, not in code.** A constant list in a page means an edit and a redeploy per section, and two pages that drift. The enums are `area_key` and `sector_key`; the labels are data. A hardcoded area list in a new page is a rejected change.

17. **Denormalisation is your decision, not the AI's.** Copying a value for speed is allowed when you can say what it costs to keep it true. Write the reason in the commit; an unexplained copy is a future contradiction.

18. **Use Realtime for unit state and counters, not for everything.** A subscription that is not closed leaks; every subscription opened in a component is closed in its cleanup, and it is used for the live things (a unit's state, a queue count), not for the whole table.

19. **One job per function or class.** Validation, pricing and messaging in one place becomes the thing nobody can change safely. Split by job before it grows, not after.

## د) الشغل الجماعي والنشر

20. **A fix goes on its own branch, then merges.** No half-finished work committed straight to `main`. Branch, commit, open the change, merge when it is green — and the commit message says what was done, as the repo's own history does.

21. **`git stash` when something urgent lands mid-feature.** Stash the half-done work, fix the urgent thing on its own branch, then pop the stash. Do not commit a half-finished file to get it out of the way.

22. **Server logic that is a few lines belongs in an Edge Function, not a server.** A WhatsApp reply, a notification, a webhook: an Edge Function is cheaper and simpler than standing up a service at this stage. Anything larger is a decision for the owner, not a default.

## Before you call a code change done

- The diff contains only what was asked, and you can explain every line of it.
- Every new table or bucket has its policy in the same change; nothing is protected by a hidden link.
- Every new list has a query that names its columns, and a plan for paging that is not `offset`.
- Nothing that can hold a key is staged, and `.gitignore` covers the file you just created.
- The page was opened and looked at, in Arabic, at 390px and 1356px.
