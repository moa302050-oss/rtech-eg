# Handover, R-TECH platform

Read [`OPERATING-GUIDE.md`](OPERATING-GUIDE.md) first: it is the product reference, in Arabic, and it decides what gets built. This file is the engineering handover: what exists, how to run it, what you may touch, and how work comes back.

## 1. What exists today

| Piece | File | Real or demo |
| --- | --- | --- |
| Public marketing site | `index.html`, `listings.html`, `unit.html`, `areas.html`, `about.html`, `contact.html`, `add.html`, `feed.html`, `owner.html` + `site.js`, `styles.css` | Real pages, static. Listings and prices are demo data. |
| Sign-in + role lists | `v25/app.html` | **Real**: Supabase email/password sign-in; the three lists (المتأخر، الوحدات، العملاء) read live views with per-role filtering. |
| Earlier screens (admin, owner, numbers) | `v2/` … `v24/`, e.g. `v23/admin.js`, `v24/owner22.js` | Design references only. No database behind them; every number is invented. Do not extend them, read them to see the intended look. |
| Database schema | `backend/supabase/migrations/*.sql` | Real, applied on the live project. Frozen, see §3. |
| Backup | `.github/workflows/db-backup.yml`, `backend/supabase/BACKUP.md` | Real, runs nightly, writes to the private repo `moa302050-oss/rtech-backups`. Never into this repo. |

The one-tap demo-account sign-in has been removed. Use an authorized Supabase account to access this page.

### Production launch blocker: test Auth accounts

The `owner`, `sara`, `karim`, and `mona` Auth accounts are for testing only. Delete all four before adding any real units or business data, then create accounts for actual team members with their required roles.

The former shared demo password was committed to Git history. The current app files no longer contain it, but copies may remain in repository history indefinitely. Treat it as permanently exposed and never reuse it.

## 2. Running it locally

It is a static site. There is no build step and no secret is needed:

```
python3 -m http.server 8000      # in the repo root
# then open http://localhost:8000/v25/app.html
```

Only `v25/app.html` reads the database. It loads `supabase-js` from a CDN and holds the project's **publishable** key, which is public by design and safe to commit.

To work with no database at all, add a `MOCK` switch in `v25/app.html` that swaps the Supabase client for an in-memory stub returning the same three shapes (late units, units, clients). That stub is the intended way to build and screenshot a phase. Until it exists, the lists will fail without a live connection, that is expected, not a bug to fix by pointing at a database.

**The live Supabase project is off limits.** It holds the business's real rows, real phone numbers and the owner's accounts, and a wrong migration there is not recoverable by you. Do not point code at it, do not run SQL against it, do not create a second project to "test against production". Build against the stub.

## 3. The database contract

Five roles in `profiles.app_role`: `platform_owner`, `admin`, `sales`, `unit_owner`, `customer`. Access is enforced by row-level security in the database, not in the page; a page that hides a row is not a permission.

Tables you may read and write (full definitions in `backend/supabase/migrations/`):

- `profiles`, id, full_name, phone, phone_verified_at, role, app_role, active, created_at, updated_at
- `owner_profiles`, profile_id, whatsapp_phone, verified_at, verified_by, internal_note
- `properties`, id, code, owner_id, status, area, sector, deal, unit_type, size_m2, beds, baths, floor, year_built, price, price_period, district, compound, furnished, description, source, published_at, responsible_id, next_step, next_step_due, review_reason, updated_by
- `property_media`, property_id, storage_path, position, mime_type, byte_size, alt_ar
- `property_status_history`, property_id, from_status, to_status, actor_id, actor_role, reason, created_at
- `search_requests` (the client), reference_code, idempotency_key, profile_id, full_name, whatsapp_phone, deal, area, sector, budget_min, budget_max, beds_min, beds_max, pay_method, timing, note, status, assigned_to, close_reason, **property_id** (the unit he asked about, use this, never `note`), responsible_id, next_step, next_step_due, distributed_at, source, updated_by
- `search_request_status_history`, the same shape as the unit history
- `owner_requests`, tracking_code, full_name, whatsapp_phone, area, sector, deal, unit_type, size_m2, price, district, compound, description, status, assigned_to, rejection_reason
- `internal_deals`, property_id, owner_id, deal, fee_percent, fee_amount, currency, closed_at, status, notes
- `contact_consents`, profile_id, phone, scope, policy_version, granted, source, property_code
- `audit_logs`, append-only: actor_id, actor_role, action, entity, entity_id, before, after, ip, created_at

**Anonymous readers.** A visitor with no session reads `public_properties` and nothing else: that view is filtered to published rows and carries only public columns. The base `properties` table requires a session, because it also holds `owner_id`, `responsible_id`, `next_step`, `next_step_due`, `review_reason`, `created_by` and `updated_by`. Never expose the base table to a visitor, and never add one of those columns to the public view.

Views: `v_late` (everything with no state, no owner, or an overdue next step, filtered by role, excluding units that are `closed` or `sold_rented` and clients that are `closed` or `won`) and `v_clients` (the only door to a client's phone number, and it now carries `property_id`). Read them; do not select a client's phone from the base table.

A unit owner can insert his own unit (policy `units_owner_insert`): only rows with `owner_id = auth.uid()` and only in `draft` or `received`.

He can also edit his own unit while it is `draft` or `rejected`, to complete what the written review reason asks for, and the only state change he may make is resubmitting it to `received` (policy `units_owner_update`). He can never set `published`, `reserved`, `sold_rented` or `paused`, and never touch another owner's unit. Everything past the review door is staff work.

States, unit (`properties.status`), with the guide's own word for the label:

| Value | Label |
| --- | --- |
| `draft` | مسودة |
| `review` | قيد المراجعة |
| `rejected` | ناقصة أو مرفوضة |
| `published` | منشورة |
| `reserved` | محجوزة |
| `sold_rented` | اتباعت أو اتأجرت |
| `paused` | موقوفة |

`review` is the review state. The enum also carries blueprint-era values that are not in the guide (`received`, `contacting`, `confirmed`, `closed`); `received` in particular is legacy and unused, since it was a second name for the review door. Do not use any of them for new screens.

Client (`search_requests.status`): `received` (جديد), `contacting` (تم التواصل), `viewing` (معاينة محددة), `after_viewing` (بعد المعاينة), `negotiating` (تفاوض أو حجز), `won` (تمت الصفقة), `closed` (مغلق). `matched` and `cancelled` are blueprint-era extras, do not use them for new screens.

Every row also carries one responsible person and one next step with a due date; anything missing one of the three appears in المتأخر.

Unit codes: `properties.code` is generated by the database (`RT-` plus a sequence). Do not send a code on insert and do not invent one, omit the column and read the value the insert returns. Existing codes keep their numbers.

**Security rules the database enforces (2026-12-28, `backend/supabase/migrations/20261228000001_security_hardening.sql`).** These came out of the security check he asked for before the first real unit goes in, and they are not optional:

- A new intake row is only ever `received`. The guard triggers on `search_requests` and `owner_requests` refuse any non-staff caller that sets `status`, `assigned_to`, `responsible_id`, `next_step`, `next_step_due`, `distributed_at`, `updated_by`, `close_reason`, `rejection_reason`, `source` or a date, and the database issues the public code itself. The anon insert policy carries the same field test, so the door holds if a trigger is ever dropped. A crafted PostgREST call fails loudly; the forms are unaffected.
- There is no published read of the base `properties` table for a signed-in user. Admin, sales and the unit owner read through their own policies; everyone else, signed in or not, reads `public_properties`.
- A photo is readable only while its unit is published: `property_media` reads go through `is_published_unit()`, and `/api/media` checks the path against `property_media` before signing it.
- Storage writes: a unit owner writes only under `property-media/<his auth uid>/…`; staff write anywhere in the bucket.
- Public status lookups are throttled per code, and new client codes carry a 6-character random block (`RT-Q-9104-96R68K`), so the sequence cannot be walked. Old codes still resolve.
- `consume_rate_limit` is executable by nobody through the API; the triggers call it as definer.
- `.gitignore` covers `.env`, `*.pem`, `*.key`, `node_modules/`, `.next/`.

**The visitor's code.** The database issues it (see above) and anon cannot read the row back, so the intake route reads it through `claim_intake_code(kind, idempotency_key, phone)`: a security-definer function that answers only for a caller who knows both the idempotency key and the phone on that row, within a day, a few times an hour. Nothing else about the row is returned. Do not open table grants to the service key for this; the function exists so the key stays without table privileges.

**Note for whoever deploys `live/`:** on this project the `service_role` role has no table privileges at all — both the legacy JWT and the new `sb_secret_…` key answer `permission denied for table …` (checked 2026-12-28). The Storage API is unaffected, so signing media URLs with the service key works. Any new server-side read needs its own narrow function like `claim_intake_code`, or the grants have to be restored on purpose, knowing what a leaked key then reaches.

**Security review 2026-12-29 (`backend/supabase/migrations/20261229000001_security_review.sql`).** The adversarial pass he asked for before the first real unit. Six holes closed in the database, all applied and tested with real roles (anon, customer, unit owner, sales, admin, platform owner):

- `service_role` could `TRUNCATE` every table in `public` (it still cannot read or write one). Truncate, references and trigger are revoked from it, and from `anon` and `authenticated`.
- `next_search_reference()` and `app_role_of(uuid)` were executable by anon: the first handed out the next public code and the counter behind it, the second answered "what is this user's role" for any uuid. Both are closed to the API roles. `me()` now carries the role lookup as `security definer`, so every policy that reads it still works.
- `profiles_guard` let an **admin** set `app_role = 'platform_owner'` on himself, which is the role that reads `internal_deals` (commission, closed deals). Only the platform owner can hand that role on. An admin can still create admins and sales.
- `profiles_guard` let any signed-in user write his own `phone_verified_at`, the marker staff read as "this number was checked". Only staff can set it now.
- `owner_requests` had no per-number ceiling (8 rows in one second, tested): it now carries the same 5-per-hour-per-number limit `search_requests` has. `contact_consents` gets 30 an hour per number.
- Both rules above skip a session with no JWT (`auth.uid()` is null), which is the SQL console, a migration or the backup role. Every API caller carries a JWT and is covered.

In `live/`: `/api/intake` no longer returns the database's error text in the response, `/api/status` no longer returns it either, and `/api/consent` only accepts a unit code shaped like `RT-…`.

**Demo accounts — closed 2026-12-30.** The four demo accounts (`owner@`, `sara@`, `karim@`, `mona@`) had the shared password that was published in this repo's history. It is rotated: each password was replaced through the Supabase Auth admin API (`PUT /auth/v1/admin/users/{id}`) and the new values live in the vault (`R-TECH demo owner/sara/karim/mona`). Checked afterwards: the old password returns `400 Invalid login credentials` for all four, the new one returns a session for all four, and the owner still lands on the real dashboard with the real rows (`v25/app.html`, `v26`, `v27` tested signed in). The accounts themselves are still there, with their demo roles; delete them and create the real team accounts before the first real unit. `rtech.eg` is not a mailbox yet, so there is still no self-service reset.

**Security pass 2026-12-30.** Every page GitHub Pages serves now carries a CSP, a referrer policy and the clickjacking guard (`security.js`); their inline scripts moved into files so the CSP can run without `'unsafe-inline'`. `live/` sends real headers from `next.config.mjs`, checks `Origin`/`Sec-Fetch-Site`/JSON on every `/api` POST (`live/lib/origin.js`), and no longer returns the database's words from `/api/consent`. Next is `15.5.31` with `postcss` overridden to a patched 8.5.x (`npm audit`: 0). gitleaks runs over the whole history in CI. The status of each item, and the five decisions that are still the user's, are in [`SECURITY-CHECKLIST.md`](SECURITY-CHECKLIST.md).

**Owner lockout guard, 2026-12-30** (`backend/supabase/migrations/20261230000001_owner_lockout_guard.sql`). The hole: `profiles_admin_all` is `for all to authenticated`, so an admin could update or delete any profile row, and `profiles_guard` only stopped an admin from *promoting himself* to platform_owner. It did not stop him from demoting the owner, setting `active = false` on the owner, or deleting the owner's row. With that row gone, `app_role_of()` answers `customer` for the owner's account, and the platform owner is out of his own platform with no way back except the SQL console. Ordered by the owner on 2026-12-30; it is the one exception to the freeze at the end of this section, recorded here and in `PROPOSALS.md`.

Three triggers hold it now, for every API caller (`auth.uid()` is not null):

- `profiles_guard` (update): a row whose current `app_role` is `platform_owner` can only be updated by a platform owner. The last active owner cannot be demoted or deactivated by anyone, including himself.
- `profiles_delete_guard` (delete, new): a `platform_owner` row can only be deleted by a platform owner, and never the last one.
- `profiles_insert_guard` (insert, new): only a platform owner can create a row that is already `platform_owner`.

Everything that worked before still works: the owner hands the role on, an admin still creates admins and sales and deactivates staff, and a session with no JWT (the SQL console, a migration, the backup role, a cascade from `auth.users`) keeps the reach it had.

Tested on the live project with two real sessions: the owner by password sign-in as `owner@rtech.eg`, the admin by a session minted for `sara@rtech.eg` through the Auth admin API.

| Attempt | Result |
| --- | --- |
| admin demotes the owner to admin | 403, `only the platform owner can change the platform owner's profile` |
| admin sets `active = false` on the owner | 403, same message |
| admin edits any field of the owner's row | 403, same message |
| admin deletes the owner's row | 403, `permission denied for table profiles` (`authenticated` has no DELETE grant); with a temporary grant inside a rolled-back transaction the trigger refuses it: `only the platform owner can delete the platform owner's profile` |
| admin promotes herself to platform_owner | 403, `only the platform owner can hand over the platform owner role` |
| admin promotes karim sales→admin and back | 200 both |
| admin deactivates, then reactivates, mona (sales) | 200 both |
| owner promotes mona sales→admin and back | 200 both |
| owner demotes himself (last owner) | 403, `cannot remove the last platform owner: hand the role to another account first` |
| owner deactivates himself (last owner) | 403, same message |
| owner hands the role to karim, then takes it back | 200 both |
| owner deletes his own row (temporary grant, rolled back) | refused, `cannot delete the last platform owner: hand the role to another account first` |

The four profile rows are back to their original roles and active after the tests. The reads the two accounts' screens make were re-checked after the change: `v_late`, `v_clients`, `properties`, `search_requests`, `viewings` and `profiles` answer 200 for both, and an anonymous visitor still reads `public_properties`.

Not covered on purpose: deleting the Auth user from the Supabase dashboard or the Auth admin API cascades into `profiles` with no JWT, and the guard skips that path because it is the console, not an employee's session. Whoever can reach the Auth admin API already holds the service key, which is a different and larger door.

**The schema is frozen.** Adding a column, changing a state, or editing a policy is a written proposal in [`PROPOSALS.md`](PROPOSALS.md), never a migration, never an `alter`, never a new policy. If a screen seems to need a new column, say so in the proposal and build the screen against what exists.

The five gaps the first phase raised were approved and closed on 2026-12-26, see `backend/supabase/migrations/20261226000002_guide_alignment.sql`. That is the record of what the live database now has; it is not a precedent for editing the schema yourself.

## 4. How work comes back

Clone this public repo, work on your own branch, push to your own fork, and hand back the branch name or a patch. Nothing merges into `main` except from us. Open a proposal in `PROPOSALS.md` in the same branch when the work needs a schema change, so the decision and the code arrive together.

## 5. What "done" means for a phase

1. It opens, the page loads with no console errors at 375 px and on desktop.
2. It writes, the action saves to the stub, or to the database when you are working against one.
3. It is screenshotted at 375 px and on desktop, and the screenshots are attached to the report.
4. The report says what was **not** built, in plain words.

## 6. Three things that get a phase rejected

1. **A changed schema**, any migration, `alter`, or new policy that was not asked for.
2. **Invented numbers on a screen**, every figure either comes from the data or is visibly labelled as demo.
3. **A redesign of a screen that was already approved**, the sign-in screen and the three role lists in `v25/app.html` are approved as they are. Build the next screens; do not restyle these.
