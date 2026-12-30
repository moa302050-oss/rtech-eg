# Proposals

The schema is frozen. Anything that needs a new column, a changed state, a new policy or a new table is written here first, as a short proposal, and only becomes a migration when it is approved.

One proposal per heading:

```
## <date>, <what changes>
Why: <the screen or rule that needs it>
Tables: <which tables and columns>
Migration: <the SQL you would run, or "none">
Effect on existing rows: <backfill, default, or none>
```


## 2026-12-31, capabilities, deactivation and the screens that follow them

Why: the owner asked for a real functional hierarchy (owner, admin, two sales), with account permissions and everything above the owner kept to the owner. `active` existed and nothing read it; sales could read every owner's number and mark an owner verified; sales could mark a deal won; an admin could publish a draft in one update; the admin could not work an owner request at all; the add-unit screen failed for sales; the owner could delete a commission row.

Tables: new `role_capabilities` (role, capability, note); `properties.status` gains the two enum values the live project already has (`review`, `reserved`); `v_clients` gains `close_reason`; new view `staff_directory`.

Migration: `backend/supabase/migrations/20261231000001_staff_capabilities_and_lockout_guard.sql`. **Written, tested on a throwaway Postgres 17 with a stub auth schema (50 checks across the five roles, all pass), NOT applied to the live project.** 20261230000001 is untouched; role changes are enforced by a second, additive trigger.

Effect on existing rows: none. No row is rewritten, no state changes. The file only adds objects, replaces policies, and appends one column to a view.

Console: `console/capabilities.js` plus the v26/v27 screens read the new table and fall back to the same matrix, so the screens can ship before the migration.

## Closed 2026-12-26: the five gaps raised by phase 1

Approved and applied on the live database. The record is `backend/supabase/migrations/20261226000002_guide_alignment.sql`.

1. **Unit states.** No change needed: the enum already had every state the guide names, including محجوزة (`reserved`). Checked against the live enum rather than assumed.
2. **Client states.** Added `viewing` (معاينة محددة), `after_viewing` (بعد المعاينة), `negotiating` (تفاوض أو حجز), `won` (تمت الصفقة). `received`, `contacting` and `closed` already covered جديد, تم التواصل and مغلق.
3. **Unit codes.** `properties.code` now defaults to `RT-` plus `property_code_seq`, which starts one above the highest existing code. Verified by a test insert that returned `RT-404` and was then deleted; RT-401 to RT-403 are untouched.
4. **Unit owner insert.** Policy `units_owner_insert`: `owner_id = auth.uid()` and status limited to `draft` or `received`.
5. **The client's unit.** `search_requests.property_id` added, indexed, exposed on `v_clients`, and backfilled from any `RT-###` written in `note` (none existed).

The freeze rule stands for everything else.


## Closed 2026-12-26 (second batch, phase 2)

Record: `backend/supabase/migrations/20261226000003_viewings_and_review_state.sql`.

1. **`review` is the review state.** Rows sitting on `received` were moved to `review`, and both owner policies now allow `review` instead of `received`. The enum keeps `received` because dropping a value rewrites rows, but it is legacy: nothing writes it, no policy allows it.
2. **`v_late` excludes sold and rented units**, not only closed ones. Clients still exclude `closed` and `won`.
3. **`viewings` table**, with the five facts the guide needs (client, unit, time, companion, result) plus `created_by`, `created_at`, `updated_at`, and the audit trigger. RLS: admin all; sales only on his own clients; a unit owner reads viewings on his unit and learns nothing about the client, because the client's row is not readable to him.


## Closed 2026-12-27: the viewings table could not be read or written by anyone

Approved by the owner's agent (smallest fix, no helper functions) and applied on the live database. Record: `backend/supabase/migrations/20261227000001_viewings_grants.sql`.

**Why:** the v27 viewings screen. On the live project, select, insert and delete on `viewings` all failed with `42501 permission denied for table search_requests`, for admin, sales and unit owner alike. The cause was not the policies' scope but the privilege under them: `search_requests` is revoked from authenticated on purpose, and every viewings policy reads it in an `exists (...)` subquery, so Postgres refused the statement at plan time.

**Tables:** `viewings` (privileges only), `search_requests` (two column privileges).

**Migration:**

```sql
grant select (id, assigned_to) on public.search_requests to authenticated;
grant delete on public.viewings to authenticated;
```

**Effect on existing rows:** none. No policy, column, enum or row changes. Phone numbers stay behind `v_clients`; RLS on `search_requests` still decides whose id and assignment a sales user can read, and the existing `viewings` policies still decide which viewings he may write or delete. A unit owner gains no access to a client.

## Closed 2026-12-29: the six database fixes from the full security review

Applied on the live database. Record: `backend/supabase/migrations/20261229000001_security_review.sql`.

Why: he asked for a complete adversarial pass over the public site, `live/`, the database, storage and secrets before the first real unit goes in.
Tables: no column and no table changed. Grants on `service_role` narrowed; `next_search_reference()` and `app_role_of(uuid)` closed to the API roles; `profiles_guard` tightened on two fields; `owner_request_guard` gained the same per-number limit `search_requests` already had; a `contact_consents` ceiling added.
Effect on existing rows: none. No row was rewritten, no state changed.

## Closed 2026-12-30: an admin could take the platform owner's role away

Approved by the owner on 2026-12-30 and applied on the live database. Record: `backend/supabase/migrations/20261230000001_owner_lockout_guard.sql`.

**Why:** he was told an employee could revoke his platform-owner privileges, and it was true. `profiles_admin_all` is `for all to authenticated using (is_admin())`, so an admin could update or delete any profile row. `profiles_guard` stopped an admin from promoting himself into `platform_owner`, but nothing stopped him from demoting an existing owner, deactivating him, or deleting his row. Deleting it made `app_role_of()` answer `customer` for the owner's account.

**Tables:** `profiles` (triggers only).

**Migration:** three trigger functions, `profiles_guard` replaced and two added (`profiles_delete_guard`, `profiles_insert_guard`). No policy, column, enum or row changed.

**Effect on existing rows:** none. No row was rewritten, no state changed, and no session lost a privilege it had: the owner still hands the role on, admins still create admins and sales and deactivate staff, and a session with no JWT keeps its reach.
