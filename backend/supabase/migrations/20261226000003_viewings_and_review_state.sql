-- ============================================================================
-- R-TECH · one review state, «المتأخر» without sold units, and viewings
--
-- Applied on the live project 2026-12-26, read back after each part.
-- ============================================================================

-- 1. `review` is the review state. `received` was a second name for the same
--    door and is now legacy: the enum keeps the value (dropping it would
--    rewrite rows) but nothing writes it and no policy allows it.
update public.properties set status = 'review' where status = 'received';

drop policy if exists units_owner_insert on public.properties;
create policy units_owner_insert on public.properties for insert to authenticated
  with check (public.me() = 'unit_owner' and owner_id = auth.uid()
              and status::text in ('draft', 'review'));

drop policy if exists units_owner_update on public.properties;
create policy units_owner_update on public.properties for update to authenticated
  using (public.me() = 'unit_owner' and owner_id = auth.uid()
         and status::text in ('draft', 'rejected'))
  with check (public.me() = 'unit_owner' and owner_id = auth.uid()
              and status::text in ('draft', 'rejected', 'review'));

-- 2. «المتأخر» does not chase a unit that is already sold or rented.
create or replace view public.v_late as
select 'unit'::text as kind, p.id, p.code, p.status::text as state,
       p.responsible_id, pr.full_name as responsible, p.next_step, p.next_step_due,
       case when p.responsible_id is null then 'no responsible'
            when p.next_step is null      then 'no next step'
            when p.next_step_due is null  then 'no due date'
            else 'overdue' end as why
from public.properties p left join public.profiles pr on pr.id = p.responsible_id
where p.status::text not in ('closed', 'sold_rented')
  and (p.responsible_id is null or p.next_step is null or p.next_step_due is null or p.next_step_due < now())
  and (public.is_admin() or p.responsible_id = auth.uid() or p.owner_id = auth.uid())
union all
select 'client'::text, s.id, s.reference_code, s.status::text,
       s.responsible_id, pr.full_name, s.next_step, s.next_step_due,
       case when s.responsible_id is null then 'no responsible'
            when s.next_step is null      then 'no next step'
            when s.next_step_due is null  then 'no due date'
            else 'overdue' end
from public.search_requests s left join public.profiles pr on pr.id = s.responsible_id
where s.status::text not in ('closed', 'won')
  and (s.responsible_id is null or s.next_step is null or s.next_step_due is null or s.next_step_due < now())
  and (public.is_admin() or s.responsible_id = auth.uid() or s.assigned_to = auth.uid());

-- 3. viewings: a status alone loses the history of what was seen and what came
--    of it. Exactly five business facts, plus who wrote the row and when.
create table if not exists public.viewings (
  id                uuid primary key default gen_random_uuid(),
  search_request_id uuid not null references public.search_requests(id) on delete cascade,
  property_id       uuid not null references public.properties(id) on delete cascade,
  scheduled_at      timestamptz not null,
  companion         text,
  result            text,
  created_by        uuid references public.profiles(id),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists viewings_client_idx    on public.viewings(search_request_id);
create index if not exists viewings_unit_idx      on public.viewings(property_id);
create index if not exists viewings_scheduled_idx on public.viewings(scheduled_at);
alter table public.viewings enable row level security;

create policy viewings_admin_all on public.viewings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- sales sees and writes viewings on the clients assigned to him, nobody else's
create policy viewings_sales_own on public.viewings for all to authenticated
  using (public.me() = 'sales' and exists (
           select 1 from public.search_requests s
            where s.id = search_request_id and s.assigned_to = auth.uid()))
  with check (public.me() = 'sales' and exists (
           select 1 from public.search_requests s
            where s.id = search_request_id and s.assigned_to = auth.uid()));

-- a unit owner sees that his unit was viewed, and nothing about the client:
-- the client's number lives on search_requests, which he cannot read
create policy viewings_owner_read on public.viewings for select to authenticated
  using (public.me() = 'unit_owner' and exists (
           select 1 from public.properties p
            where p.id = property_id and p.owner_id = auth.uid()));

create trigger trg_audit_viewings after insert or update or delete on public.viewings
  for each row execute function public.audit_row();

grant select, insert, update on public.viewings to authenticated;
