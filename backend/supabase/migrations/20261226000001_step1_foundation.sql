-- ============================================================================
-- R-TECH · step 1, the foundation — applied to rtech-eg on 26 Dec 2026.
-- Source: his operating guide (دليل تنظيم المنصة), section 7.1.
-- This file is the record of what is live; it reproduces the project from scratch.
-- ============================================================================

-- 1. the five roles
do $$ begin
  create type public.app_role as enum ('platform_owner','admin','sales','unit_owner','customer');
exception when duplicate_object then null; end $$;
alter table public.profiles add column if not exists app_role public.app_role not null default 'customer';
alter table public.profiles add column if not exists active boolean not null default true;
create or replace function public.app_role_of(uid uuid) returns public.app_role
language sql stable security definer set search_path = public as $$
  select coalesce((select app_role from public.profiles where id = uid), 'customer'::public.app_role)
$$;
create or replace function public.me() returns public.app_role
language sql stable as $$ select public.app_role_of(auth.uid()) $$;
create or replace function public.is_owner() returns boolean
language sql stable as $$ select public.me() = 'platform_owner' $$;
create or replace function public.is_admin() returns boolean
language sql stable as $$ select public.me() in ('platform_owner','admin') $$;
create or replace function public.is_staff() returns boolean
language sql stable as $$ select public.me() in ('platform_owner','admin','sales') $$;

-- 2. the three things on units and clients
alter table public.properties add column if not exists responsible_id uuid references public.profiles(id);
alter table public.properties add column if not exists next_step      text;
alter table public.properties add column if not exists next_step_due  timestamptz;
alter table public.properties add column if not exists review_reason  text;
alter table public.properties add column if not exists updated_by     uuid references public.profiles(id);
alter table public.search_requests add column if not exists responsible_id uuid references public.profiles(id);
alter table public.search_requests add column if not exists next_step      text;
alter table public.search_requests add column if not exists next_step_due  timestamptz;
alter table public.search_requests add column if not exists distributed_at timestamptz;
alter table public.search_requests add column if not exists source         text;
alter table public.search_requests add column if not exists updated_by     uuid references public.profiles(id);

-- 3. «المتأخر» — filtered per role inside the view
create or replace view public.v_late as
select 'unit'::text as kind, p.id, p.code, p.status::text as state,
       p.responsible_id, pr.full_name as responsible, p.next_step, p.next_step_due,
       case when p.responsible_id is null then 'no responsible'
            when p.next_step is null      then 'no next step'
            when p.next_step_due is null  then 'no due date'
            else 'overdue' end as why
from public.properties p left join public.profiles pr on pr.id = p.responsible_id
where p.status::text <> 'closed'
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
where s.status::text not in ('closed','won')
  and (s.responsible_id is null or s.next_step is null or s.next_step_due is null or s.next_step_due < now())
  and (public.is_admin() or s.responsible_id = auth.uid() or s.assigned_to = auth.uid());

-- 4. the log: append only, every write recorded with the actor and his role
alter table public.audit_logs add column if not exists app_role public.app_role;
create or replace function public.audit_row() returns trigger
language plpgsql security definer set search_path = public as $$
declare ar public.app_role := public.me();
        leg public.actor_role;
begin
  leg := case when ar in ('platform_owner','admin','sales') then 'staff'::public.actor_role
              else 'owner'::public.actor_role end;
  if tg_op = 'INSERT' then
    insert into public.audit_logs(actor_id, actor_role, app_role, action, entity, entity_id, after)
    values (auth.uid(), leg, ar, 'insert', tg_table_name, coalesce(to_jsonb(new)->>'id',''), to_jsonb(new));
    return new;
  elsif tg_op = 'UPDATE' then
    insert into public.audit_logs(actor_id, actor_role, app_role, action, entity, entity_id, before, after)
    values (auth.uid(), leg, ar, 'update', tg_table_name, coalesce(to_jsonb(new)->>'id',''), to_jsonb(old), to_jsonb(new));
    return new;
  else
    insert into public.audit_logs(actor_id, actor_role, app_role, action, entity, entity_id, before)
    values (auth.uid(), leg, ar, 'delete', tg_table_name, coalesce(to_jsonb(old)->>'id',''), to_jsonb(old));
    return old;
  end if;
end $$;
drop trigger if exists trg_audit_properties      on public.properties;
create trigger trg_audit_properties      after insert or update or delete on public.properties      for each row execute function public.audit_row();
drop trigger if exists trg_audit_search_requests on public.search_requests;
create trigger trg_audit_search_requests after insert or update or delete on public.search_requests for each row execute function public.audit_row();
drop trigger if exists trg_audit_profiles        on public.profiles;
create trigger trg_audit_profiles        after insert or update or delete on public.profiles        for each row execute function public.audit_row();
drop trigger if exists trg_audit_internal_deals  on public.internal_deals;
create trigger trg_audit_internal_deals  after insert or update or delete on public.internal_deals  for each row execute function public.audit_row();
revoke update, delete on public.audit_logs from authenticated;
revoke update, delete on public.audit_logs from anon;

-- 5. units: public reads published, sales reads published and reserved, owner/admin write
do $$ declare r record; begin
  for r in select policyname from pg_policies where schemaname='public' and tablename='properties' loop
    execute format('drop policy if exists %I on public.properties', r.policyname);
  end loop; end $$;
alter table public.properties enable row level security;
create policy units_read_published on public.properties for select to anon, authenticated using (status = 'published');
create policy units_read_own on public.properties for select to authenticated using (owner_id = auth.uid());
create policy units_sales_read on public.properties for select to authenticated using (public.me() = 'sales' and status::text in ('published','reserved'));
create policy units_admin_all on public.properties for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 6. clients: admin all, sales only his own
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname='public' and tablename in ('search_requests','owner_requests') loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop; end $$;
alter table public.search_requests enable row level security;
alter table public.owner_requests enable row level security;
create policy clients_admin_all on public.search_requests for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy clients_sales_read on public.search_requests for select to authenticated using (public.me() = 'sales' and assigned_to = auth.uid());
create policy clients_sales_update on public.search_requests for update to authenticated using (public.me() = 'sales' and assigned_to = auth.uid()) with check (public.me() = 'sales' and assigned_to = auth.uid());
create policy clients_insert_public on public.search_requests for insert to anon with check (true);
create policy owner_requests_insert_public on public.owner_requests for insert to anon with check (true);
create policy owner_requests_admin_all on public.owner_requests for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy owner_requests_read_own on public.owner_requests for select to authenticated using (profile_id = auth.uid());

-- 7. deals and profit: the platform owner alone; the log is readable, not writable
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname='public' and tablename in ('internal_deals','audit_logs','property_status_history') loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop; end $$;
alter table public.internal_deals enable row level security;
alter table public.audit_logs enable row level security;
alter table public.property_status_history enable row level security;
create policy deals_owner_only on public.internal_deals for all to authenticated using (public.is_owner()) with check (public.is_owner());
create policy audit_read_staff on public.audit_logs for select to authenticated using (public.is_admin());
create policy unit_history_read on public.property_status_history for select to authenticated using (public.is_staff() or exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()));
create policy unit_history_admin_write on public.property_status_history for insert to authenticated with check (public.is_admin());

-- 8. the client's number lives behind v_clients
create or replace view public.v_clients as
select s.id, s.reference_code, s.full_name,
       case when public.is_admin() or (public.me() = 'sales' and s.assigned_to = auth.uid())
            then s.whatsapp_phone else null end as whatsapp_phone,
       s.deal, s.area, s.sector, s.budget_min, s.budget_max, s.beds_min, s.beds_max,
       s.pay_method, s.timing, s.note, s.status, s.assigned_to, s.responsible_id,
       s.next_step, s.next_step_due, s.distributed_at, s.created_at, s.updated_at
from public.search_requests s
where public.is_admin() or (public.me() = 'sales' and s.assigned_to = auth.uid());
revoke all on public.v_clients from anon;
grant select on public.v_clients to authenticated;
grant select on public.v_late to authenticated;
revoke select on public.search_requests from authenticated;
grant insert, update on public.search_requests to authenticated;
grant select, insert, update on public.properties to authenticated;

-- 9. creating a client fired its history row before the row existed (FK violation).
--    The created row is written after insert now.
create or replace function public.search_request_defaults() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_role public.actor_role := case when auth.uid() is null then 'system' else 'owner' end;
begin
  if public.is_staff() then v_role := 'staff'; end if;
  if tg_op = 'INSERT' then
    if new.reference_code is null or new.reference_code = '' then
      new.reference_code := public.next_search_reference();
    end if;
    if not public.consume_rate_limit('search_request', new.whatsapp_phone, 5, 3600) then
      raise exception 'rate limit: too many search requests from this number in the last hour'
        using errcode = 'check_violation';
    end if;
    return new;
  end if;
  new.updated_at := now();
  if new.status is distinct from old.status then
    insert into public.search_request_status_history (request_id, from_status, to_status, actor_id, actor_role, reason)
    values (new.id, old.status, new.status, auth.uid(), v_role, nullif(current_setting('rtech.status_reason', true), ''));
  end if;
  return new;
end $$;
create or replace function public.search_request_created() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_role public.actor_role := case when auth.uid() is null then 'system' else 'owner' end;
begin
  if public.is_staff() then v_role := 'staff'; end if;
  insert into public.search_request_status_history (request_id, from_status, to_status, actor_id, actor_role, reason)
  values (new.id, null, new.status, auth.uid(), v_role, 'created');
  return new;
end $$;
drop trigger if exists trg_search_request_created on public.search_requests;
create trigger trg_search_request_created after insert on public.search_requests
for each row execute function public.search_request_created();

-- 10. the old audit triggers would double-log next to audit_row
drop trigger if exists properties_audit on public.properties;
drop trigger if exists search_requests_audit on public.search_requests;

-- 11. same defect on units: history before the row existed
create or replace function public.log_property_status() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_actor uuid := auth.uid();
        v_role public.actor_role := case when auth.uid() is null then 'system' else 'owner' end;
begin
  if public.is_staff() then v_role := 'staff'; end if;
  if tg_op = 'INSERT' then
    if new.status = 'published' then new.published_at := coalesce(new.published_at, now()); end if;
    return new;
  end if;
  if new.status is distinct from old.status then
    insert into public.property_status_history (property_id, from_status, to_status, actor_id, actor_role, reason)
    values (new.id, old.status, new.status, v_actor, v_role, nullif(current_setting('rtech.status_reason', true), ''));
    if new.status = 'published' then new.published_at := coalesce(new.published_at, now()); end if;
  end if;
  return new;
end $$;
create or replace function public.property_created() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_actor uuid := auth.uid();
        v_role public.actor_role := case when auth.uid() is null then 'system' else 'owner' end;
begin
  if public.is_staff() then v_role := 'staff'; end if;
  insert into public.property_status_history (property_id, from_status, to_status, actor_id, actor_role, reason)
  values (new.id, null, new.status, v_actor, v_role, 'created');
  return new;
end $$;
drop trigger if exists trg_property_created on public.properties;
create trigger trg_property_created after insert on public.properties
for each row execute function public.property_created();

-- 12. table grants the roles need
grant select, insert, update, delete on public.internal_deals to authenticated;
grant select on public.audit_logs to authenticated;
grant select on public.property_status_history to authenticated;
grant select on public.search_request_status_history to authenticated;
grant select on public.owner_profiles to authenticated;

-- 13. profiles: read own, admin all, and nobody promotes himself
do $$ declare r record; begin
  for r in select policyname from pg_policies where schemaname='public' and tablename='profiles' loop
    execute format('drop policy if exists %I on public.profiles', r.policyname);
  end loop; end $$;
alter table public.profiles enable row level security;
create policy profiles_read_own on public.profiles for select to authenticated using (id = auth.uid());
create policy profiles_admin_all on public.profiles for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy profiles_update_own on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create or replace function public.profiles_guard() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if (new.app_role is distinct from old.app_role or new.active is distinct from old.active)
     and not public.is_admin() and auth.uid() is not null then
    raise exception 'only the platform owner or an admin can change a role'
      using errcode = 'insufficient_privilege';
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists trg_profiles_guard on public.profiles;
create trigger trg_profiles_guard before update on public.profiles
for each row execute function public.profiles_guard();
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.owner_profiles to authenticated;
