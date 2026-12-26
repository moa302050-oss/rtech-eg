-- ============================================================================
-- R-TECH · closing the five gaps between the operating guide and the schema
--
-- The guide (docs/OPERATING-GUIDE.md) is law; the schema has to serve it.
-- Nothing here touches existing rows' data except the client→unit backfill,
-- which only fills a column that did not exist before.
--
-- Applied on the live project 2026-12-26, chunk by chunk, reading back after
-- each one. Kept here as the record of the live state.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Unit states. No change: the enum already carries every state the guide
--    names. Checked on the live database, not assumed:
--      مسودة           -> draft
--      قيد المراجعة    -> review
--      ناقصة أو مرفوضة -> rejected
--      منشورة          -> published
--      محجوزة          -> reserved          (already present)
--      اتباعت/اتأجرت   -> sold_rented
--      موقوفة          -> paused
--    The enum also carries blueprint-era values that are not in the guide
--    (received, contacting, confirmed, closed). They stay: dropping an enum
--    value would rewrite rows, and the freeze rule says no.
-- ---------------------------------------------------------------------------

-- ---------------------------------------------------------------------------
-- 2. Client states. The guide has seven; the enum had five.
--    جديد -> received, تم التواصل -> contacting, مغلق -> closed already exist.
--    The four missing ones are added below. (matched and cancelled are
--    blueprint-era extras and stay.)
-- ---------------------------------------------------------------------------
alter type public.search_request_status add value if not exists 'viewing';        -- معاينة محددة
alter type public.search_request_status add value if not exists 'after_viewing';  -- بعد المعاينة
alter type public.search_request_status add value if not exists 'negotiating';    -- تفاوض أو حجز
alter type public.search_request_status add value if not exists 'won';            -- تمت الصفقة

-- ---------------------------------------------------------------------------
-- 3. Unit code, generated. Nobody types RT-### by hand again.
--    The sequence starts one above the highest code that already exists, so
--    existing codes keep their values and no number is ever reused.
-- ---------------------------------------------------------------------------
create sequence if not exists public.property_code_seq;

select setval(
  'public.property_code_seq',
  coalesce((select max(nullif(regexp_replace(code, '\D', '', 'g'), '')::bigint)
            from public.properties), 0) + 1,
  false);

alter table public.properties
  alter column code set default ('RT-' || lpad(nextval('public.property_code_seq')::text, 3, '0'));

-- the inserting role evaluates the default, so it needs the sequence
grant usage on sequence public.property_code_seq to authenticated;

-- ---------------------------------------------------------------------------
-- 4. A unit owner can insert his own unit, and cannot push it past the
--    review door: only draft or received, only for himself.
-- ---------------------------------------------------------------------------
drop policy if exists units_owner_insert on public.properties;
create policy units_owner_insert on public.properties for insert to authenticated
  with check (
    public.me() = 'unit_owner'
    and owner_id = auth.uid()
    and status::text in ('draft', 'received')
  );

-- ---------------------------------------------------------------------------
-- 5. A client points at the unit he asked about, instead of stuffing the code
--    into `note`. Backfill reads any code that was written into the note, so
--    nothing already recorded is lost.
-- ---------------------------------------------------------------------------
alter table public.search_requests
  add column if not exists property_id uuid references public.properties(id) on delete set null;

create index if not exists search_requests_property_idx
  on public.search_requests(property_id);

update public.search_requests s
   set property_id = p.id
  from public.properties p
 where s.property_id is null
   and s.note ~ 'RT-[0-9]{3,}'
   and p.code = substring(s.note from 'RT-[0-9]{3,}');

-- the client view is the only door staff have to a client, so the new column
-- has to be in it
-- a new column cannot be inserted mid-view with CREATE OR REPLACE, so the
-- view is dropped and rebuilt with property_id appended
drop view if exists public.v_clients;
create view public.v_clients as
select s.id, s.reference_code, s.full_name,
       case when public.is_admin() or (public.me() = 'sales' and s.assigned_to = auth.uid())
            then s.whatsapp_phone else null end as whatsapp_phone,
       s.deal, s.area, s.sector, s.budget_min, s.budget_max, s.beds_min, s.beds_max,
       s.pay_method, s.timing, s.note, s.status, s.assigned_to, s.responsible_id,
       s.next_step, s.next_step_due, s.distributed_at, s.created_at, s.updated_at,
       s.property_id
from public.search_requests s
where public.is_admin() or (public.me() = 'sales' and s.assigned_to = auth.uid());
revoke all on public.v_clients from anon;
grant select on public.v_clients to authenticated;

-- ---------------------------------------------------------------------------
-- 6. A unit owner completes a unit that came back to him.
--    The guide: ناقصة أو مرفوضة goes back to its owner to complete what the
--    written reason asks for, then returns to review. So he may update his own
--    row while it is draft or rejected, and the only state change he may make
--    is resubmitting it to received. He can never set published, reserved,
--    sold_rented or paused, and never touch another owner's unit.
--
--    Verified on the live database with a real unit_owner identity:
--      own rejected unit -> received          succeeded
--      another owner's unit                   invisible and untouched (0 rows)
--      own unit -> published                  refused: new row violates row-level
--                                             security policy
-- ---------------------------------------------------------------------------
drop policy if exists units_owner_update on public.properties;
create policy units_owner_update on public.properties for update to authenticated
  using (public.me() = 'unit_owner' and owner_id = auth.uid()
         and status::text in ('draft', 'rejected'))
  with check (public.me() = 'unit_owner' and owner_id = auth.uid()
              and status::text in ('draft', 'rejected', 'received'));
