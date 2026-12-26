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


## Closed 2026-12-26: the five gaps raised by phase 1

Approved and applied on the live database. The record is `backend/supabase/migrations/20261226000002_guide_alignment.sql`.

1. **Unit states.** No change needed: the enum already had every state the guide names, including محجوزة (`reserved`). Checked against the live enum rather than assumed.
2. **Client states.** Added `viewing` (معاينة محددة), `after_viewing` (بعد المعاينة), `negotiating` (تفاوض أو حجز), `won` (تمت الصفقة). `received`, `contacting` and `closed` already covered جديد, تم التواصل and مغلق.
3. **Unit codes.** `properties.code` now defaults to `RT-` plus `property_code_seq`, which starts one above the highest existing code. Verified by a test insert that returned `RT-404` and was then deleted; RT-401 to RT-403 are untouched.
4. **Unit owner insert.** Policy `units_owner_insert`: `owner_id = auth.uid()` and status limited to `draft` or `received`.
5. **The client's unit.** `search_requests.property_id` added, indexed, exposed on `v_clients`, and backfilled from any `RT-###` written in `note` (none existed).

The freeze rule stands for everything else.
