-- ============================================================================
-- R-TECH · الصلاحيات: قدرات (capabilities) + حماية المالك من الإقصاء
-- PROPOSED MIGRATION — NOT APPLIED, NOT PUSHED.
-- Written 2026-12-31 as a design deliverable. It has never run on any database.
--
-- Read before running:
--   1. The repo's own rule (docs/HANDOVER.md §3, docs/PROPOSALS.md) is that a
--      schema change enters as a proposal first. This file is the SQL that
--      proposal would carry, not a permission to skip that step.
--   2. Run §0 alone first (the two enum values), then the rest inside one
--      transaction. ALTER TYPE ... ADD VALUE cannot be used in the same
--      transaction that writes the new value.
--   3. Run the checks in §12 on a copy of the project, signed in as each of the
--      five roles, before it goes anywhere near the live project.
--   4. Rollback: every object here is additive except the policy replacements.
--      §13 lists what to put back.
--
-- What this changes, in one paragraph: staff permissions stop being "the name
-- of the role" and become a list of named capabilities held in a table, so a
-- screen asks "may this account approve a unit" instead of "is this account an
-- admin". Accounts that are switched off (`profiles.active = false`) actually
-- lose their access on the next request. Only the platform owner can change a
-- role or switch an account off, and the system refuses any change that would
-- leave the platform with no active owner. Units get a state machine, a
-- rejection needs a written reason, and a client can only be marked "تمت
-- الصفقة" by an admin or the owner. The commission table can no longer be
-- deleted from. The audit trail gains the tables it was missing.
-- ============================================================================


-- ============================================================================
-- §0 · enum values the live project already has and the migrations never add
--
-- Found while writing this: `properties.status` is created in
-- 20261221000001_init.sql with (draft, received, contacting, confirmed,
-- published, paused, rejected, sold_rented). `review` and `reserved` are used
-- by every review policy and by 20261226000003, and are never added. On the
-- live project they exist (the enum was built before init.sql was written), so
-- nothing looks wrong there. On a project rebuilt from this folder,
-- `update ... set status = 'review'` fails and the review queue is dead.
--
-- Run these two lines on their own, then commit, then run the rest.
-- ============================================================================
alter type public.property_status add value if not exists 'review';
alter type public.property_status add value if not exists 'reserved';


begin;

-- ============================================================================
-- §1 · capabilities: the permission list is data, not a role name
-- ============================================================================
create table if not exists public.role_capabilities (
  role       public.app_role not null,
  capability text            not null,
  note       text,
  primary key (role, capability)
);

alter table public.role_capabilities enable row level security;

-- every signed-in account may read the list (it is not secret, and the console
-- uses it to hide buttons the database would refuse anyway)
create policy role_capabilities_read on public.role_capabilities
  for select to authenticated using (true);

-- only the platform owner edits it
create policy role_capabilities_owner_write on public.role_capabilities
  for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

revoke all on public.role_capabilities from anon, authenticated;
grant select, insert, update, delete on public.role_capabilities to authenticated;

-- The matrix. One row per (role, capability). This block is the same table that
-- is printed in the PDF; if the two ever disagree, this one is the truth.
insert into public.role_capabilities (role, capability) values
  -- units ------------------------------------------------------------------
  ('platform_owner','unit.view_all'), ('admin','unit.view_all'),
  ('platform_owner','unit.view_assigned'), ('admin','unit.view_assigned'), ('sales','unit.view_assigned'),
  ('platform_owner','unit.view_own'), ('admin','unit.view_own'), ('unit_owner','unit.view_own'),
  ('platform_owner','unit.create'), ('admin','unit.create'), ('sales','unit.create'), ('unit_owner','unit.create'),
  ('platform_owner','unit.edit_content'), ('admin','unit.edit_content'), ('unit_owner','unit.edit_content'),
  ('platform_owner','unit.edit_workflow'), ('admin','unit.edit_workflow'), ('sales','unit.edit_workflow'),
  ('platform_owner','unit.approve'), ('admin','unit.approve'),
  ('platform_owner','unit.reject'), ('admin','unit.reject'),
  ('platform_owner','unit.pause'), ('admin','unit.pause'),
  ('platform_owner','unit.close'), ('admin','unit.close'),
  ('platform_owner','unit.delete'),
  ('platform_owner','unit.media_write'), ('admin','unit.media_write'), ('sales','unit.media_write'), ('unit_owner','unit.media_write'),
  -- owner requests and owner contact ---------------------------------------
  ('platform_owner','owner_request.view'), ('admin','owner_request.view'),
  ('platform_owner','owner_request.assign'), ('admin','owner_request.assign'),
  ('platform_owner','owner_request.reject'), ('admin','owner_request.reject'),
  ('platform_owner','owner_request.delete'),
  ('platform_owner','owner_contact.reveal'), ('admin','owner_contact.reveal'), ('sales','owner_contact.reveal'),
  ('platform_owner','owner_verify'), ('admin','owner_verify'),
  -- clients ----------------------------------------------------------------
  ('platform_owner','client.view_all'), ('admin','client.view_all'),
  ('platform_owner','client.view_assigned'), ('admin','client.view_assigned'), ('sales','client.view_assigned'),
  ('platform_owner','client.edit_assigned'), ('admin','client.edit_assigned'), ('sales','client.edit_assigned'),
  ('platform_owner','client.assign'), ('admin','client.assign'),
  ('platform_owner','client.win'), ('admin','client.win'),
  ('platform_owner','client.phone_all'), ('admin','client.phone_all'),
  ('platform_owner','client.phone_assigned'), ('admin','client.phone_assigned'), ('sales','client.phone_assigned'),
  ('platform_owner','client.delete'),
  -- viewings ---------------------------------------------------------------
  ('platform_owner','viewing.view_all'), ('admin','viewing.view_all'),
  ('platform_owner','viewing.view_assigned'), ('admin','viewing.view_assigned'), ('sales','viewing.view_assigned'),
  ('platform_owner','viewing.write_assigned'), ('admin','viewing.write_assigned'), ('sales','viewing.write_assigned'),
  ('platform_owner','viewing.delete'), ('admin','viewing.delete'), ('sales','viewing.delete'),
  -- deals and money --------------------------------------------------------
  ('platform_owner','deal.view'), ('platform_owner','deal.write'),
  -- staff ------------------------------------------------------------------
  ('platform_owner','staff.view'), ('admin','staff.view'), ('sales','staff.view'),
  ('platform_owner','staff.manage'), ('platform_owner','staff.deactivate'),
  -- a rule on the system, not a permission a role holds: every account obeys it
  ('platform_owner','account.revoke_effective'), ('admin','account.revoke_effective'),
  ('sales','account.revoke_effective'), ('unit_owner','account.revoke_effective'),
  ('customer','account.revoke_effective'),
  -- log --------------------------------------------------------------------
  ('platform_owner','log.view'), ('admin','log.view'),
  -- settings ---------------------------------------------------------------
  ('platform_owner','settings.rates'), ('platform_owner','settings.areas'), ('platform_owner','settings.company'),
  -- data -------------------------------------------------------------------
  ('platform_owner','data.export')
on conflict (role, capability) do nothing;

-- ============================================================================
-- §2 · who am I, and am I still allowed in
--
-- Before: `active` existed and nothing read it. A staff member switched off in
-- the console kept every permission until his token expired, and a refresh
-- token keeps minting new ones. Now me() itself answers 'customer' for a
-- switched-off account, and every helper below checks it as well.
--
-- The token is not revoked by the database. Deactivating an account has to be
-- paired with Supabase's own sign-out (the admin API drops the sessions and the
-- refresh tokens); the rules here make sure that even a live token reaches
-- nothing.
-- ============================================================================
-- The single point that makes deactivation real: a switched-off account answers
-- 'customer' to every policy that asks me(). Policies that test
-- `me() = 'sales'` directly (units_sales_read, clients_sales_read,
-- viewings_sales_*, v_clients, v_late) were the ones that kept working after a
-- deactivation, because me() read the role and never the switch.
create or replace function public.me()
returns public.app_role
language sql stable security definer set search_path = public, pg_temp
as $$
  select case
           when coalesce((select p.active from public.profiles p where p.id = auth.uid()), false)
             then public.app_role_of(auth.uid())
           else 'customer'::public.app_role
         end
$$;

create or replace function public.is_active() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((select p.active from public.profiles p where p.id = auth.uid()), false)
$$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select public.me() = 'platform_owner' and public.is_active()
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select public.me() in ('platform_owner','admin') and public.is_active()
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select public.me() in ('platform_owner','admin','sales') and public.is_active()
$$;

-- the one question a policy should ask
create or replace function public.has_cap(p_capability text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1
      from public.role_capabilities rc
      join public.profiles p on p.id = auth.uid()
     where p.active
       and rc.role = p.app_role
       and rc.capability = p_capability
  )
$$;

revoke all on function public.is_active() from public;
revoke all on function public.has_cap(text) from public;
grant execute on function public.is_active() to authenticated;
grant execute on function public.has_cap(text) to authenticated;

-- ============================================================================
-- §3 · roles and switches are the platform owner's
--
-- 20261230000001 (applied 30 Dec) already protects the platform_owner row
-- itself: only an owner updates it, the last owner cannot be demoted,
-- switched off or deleted, and only an owner creates one. That file is not
-- redefined here and nothing in it is loosened.
--
-- What it does not cover: an admin can still hand out admin and sales, can
-- still demote a sales to customer, and can still switch a staff account off.
-- The guide gives the team and the permissions to the owner («الفريق
-- والصلاحيات» under الإدارة), and forbids the admin to change rates, not roles,
-- which is how the admin's card was read. The instruction behind this design is
-- narrower: account permissions are the owner's alone.
--
-- So this is a second, separate BEFORE UPDATE trigger on profiles. Two
-- triggers both have to pass; neither replaces the other. `profiles_00_` sorts
-- before `trg_profiles_guard`, so this one answers first.
-- ============================================================================
create or replace function public.profiles_role_guard()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  -- the console, a migration, the backup role and a cascade from auth.users
  -- carry no JWT and keep the reach they always had
  if auth.uid() is null then return new; end if;

  if new.app_role is distinct from old.app_role or new.active is distinct from old.active then
    if not public.is_owner() then
      raise exception 'only the platform owner changes a role or switches an account on or off'
        using errcode = 'insufficient_privilege';
    end if;
    if new.app_role is distinct from old.app_role and old.id = auth.uid() then
      raise exception 'an account cannot change its own role'
        using errcode = 'insufficient_privilege';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_00_role_guard on public.profiles;
create trigger profiles_00_role_guard
  before update on public.profiles
  for each row execute function public.profiles_role_guard();

-- ============================================================================
-- §4 · units: a state machine, and a column guard for the two non-admin roles
--
-- Before: `units_admin_all` was one policy for every command, so the only rule
-- about publishing was the screen's. Any admin update could take a draft
-- straight to published, and `published_at` was written by the browser.
-- ============================================================================
drop policy if exists units_admin_all on public.properties;

create policy units_admin_read on public.properties
  for select to authenticated using (public.is_admin());

-- sales: what is public, plus what is his. Before, a sales agent could not read
-- a unit he had created himself, so his own new unit vanished from his screen.
drop policy if exists units_sales_read on public.properties;
create policy units_sales_read on public.properties
  for select to authenticated using (
    public.me() = 'sales' and (
      status::text in ('published','reserved')
      or responsible_id = auth.uid()
      or created_by = auth.uid()
    )
  );

create policy units_staff_insert on public.properties
  for insert to authenticated with check (
    public.has_cap('unit.create')
    and created_by = auth.uid()
    and status::text in ('draft','review')
    and (public.is_admin() or responsible_id is null or responsible_id = auth.uid())
  );

create policy units_staff_update on public.properties
  for update to authenticated
  using (public.is_admin()
         or (public.has_cap('unit.edit_workflow') and responsible_id = auth.uid()))
  with check (public.is_admin()
         or (public.has_cap('unit.edit_workflow') and responsible_id = auth.uid()));

-- the row records who created it without trusting the browser: v26/add.js does
-- not send created_by, and it should not have to
create or replace function public.properties_before_insert()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is not null then
    new.created_by := coalesce(new.created_by, auth.uid());
    if public.me() = 'unit_owner' then
      new.owner_id := auth.uid();
    end if;
  end if;
  return new;
end $$;

drop trigger if exists properties_00_before_insert on public.properties;
create trigger properties_00_before_insert
  before insert on public.properties
  for each row execute function public.properties_before_insert();

-- no delete policy for anyone: `authenticated` holds no DELETE grant on
-- properties, and that stays true. Archiving is `paused`, not deletion.

create or replace function public.unit_transition_guard()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
declare v_from text := old.status::text;
        v_to   text := new.status::text;
begin
  -- a direct database session (console, migration, backup) is not policed
  if auth.uid() is null then return new; end if;
  if v_to = v_from then return new; end if;

  -- the unit owner's only move, already enforced by his update policy
  if public.me() = 'unit_owner' then
    if v_from in ('draft','rejected') and v_to = 'review' then
      return new;
    end if;
    raise exception 'a unit owner may only send a draft or a returned unit back to review'
      using errcode = 'insufficient_privilege';
  end if;

  -- legacy blueprint-era values: let them move, do not let them be written
  if v_from in ('received','contacting','confirmed','closed') then
    if v_to not in ('review','draft') then
      raise exception 'a legacy unit state can only move to review or draft'
        using errcode = 'insufficient_privilege';
    end if;
    return new;
  end if;

  -- the guide's own table, and the capability each move needs
  if v_from = 'draft' and v_to = 'rejected' then
    if not public.has_cap('unit.reject') then raise exception 'not your permission: reject a unit' using errcode='insufficient_privilege'; end if;
    if coalesce(length(btrim(new.review_reason)),0) < 4 then
      raise exception 'a rejection needs a written reason the owner can read' using errcode='check_violation';
    end if;
    return new;
  end if;

  if v_from in ('draft','rejected','paused') and v_to = 'review' then
    if not public.has_cap('unit.edit_workflow') and not public.has_cap('unit.approve') then
      raise exception 'not your permission: send a unit to review' using errcode='insufficient_privilege';
    end if;
    return new;
  end if;

  if v_from = 'review' and v_to = 'published' then
    if not public.has_cap('unit.approve') then raise exception 'not your permission: publish a unit' using errcode='insufficient_privilege'; end if;
    new.published_at := now();          -- the server's clock, not the browser's
    new.review_reason := null;
    return new;
  end if;

  if v_from = 'review' and v_to = 'rejected' then
    if not public.has_cap('unit.reject') then raise exception 'not your permission: reject a unit' using errcode='insufficient_privilege'; end if;
    if coalesce(length(btrim(new.review_reason)),0) < 4 then
      raise exception 'a rejection needs a written reason the owner can read' using errcode='check_violation';
    end if;
    return new;
  end if;

  if v_from in ('published','reserved') and v_to = 'paused' then
    if not public.has_cap('unit.pause') then raise exception 'not your permission: pause a unit' using errcode='insufficient_privilege'; end if;
    return new;
  end if;

  if v_from in ('published','reserved','paused') and v_to = 'reserved' then
    if not public.has_cap('unit.close') then raise exception 'not your permission: reserve a unit' using errcode='insufficient_privilege'; end if;
    return new;
  end if;

  if v_from in ('published','reserved') and v_to = 'sold_rented' then
    if not public.has_cap('unit.close') then raise exception 'not your permission: close a unit' using errcode='insufficient_privilege'; end if;
    return new;
  end if;

  if v_from = 'reserved' and v_to = 'published' then
    if not public.has_cap('unit.close') then raise exception 'not your permission: release a reservation' using errcode='insufficient_privilege'; end if;
    return new;
  end if;

  raise exception 'this unit cannot move from % to %', v_from, v_to
    using errcode = 'check_violation';
end;
$$;

drop trigger if exists properties_00_transition_guard on public.properties;
create trigger properties_00_transition_guard
  before update on public.properties
  for each row execute function public.unit_transition_guard();

-- Column guard: RLS decides which rows, this decides which columns. A sales
-- agent moves the follow-up; he does not rewrite the price of a published unit
-- or the public description. A unit owner completes his own content; the
-- workflow columns are the team's.
create or replace function public.unit_column_guard()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null or public.is_admin() then return new; end if;

  if public.me() = 'unit_owner' then
    -- status is not in this list on purpose: the transition guard above decides
    -- it, so the owner's one legal move (draft/rejected -> review) still works
    if row(new.responsible_id, new.next_step, new.next_step_due, new.updated_by,
           new.review_reason, new.published_at, new.code, new.owner_id,
           new.created_by, new.source)
       is distinct from
       row(old.responsible_id, old.next_step, old.next_step_due, old.updated_by,
           old.review_reason, old.published_at, old.code, old.owner_id,
           old.created_by, old.source)
    then
      raise exception 'a unit owner edits the unit itself; the follow-up and the review belong to the team'
        using errcode = 'insufficient_privilege';
    end if;
    return new;
  end if;

  if public.me() = 'sales' then
    if row(new.code, new.owner_id, new.area, new.sector, new.deal,
           new.unit_type, new.size_m2, new.beds, new.baths, new.floor,
           new.year_built, new.price, new.price_period, new.district,
           new.compound, new.furnished, new.description, new.source,
           new.published_at, new.review_reason, new.created_by)
       is distinct from
       row(old.code, old.owner_id, old.area, old.sector, old.deal,
           old.unit_type, old.size_m2, old.beds, old.baths, old.floor,
           old.year_built, old.price, old.price_period, old.district,
           old.compound, old.furnished, old.description, old.source,
           old.published_at, old.review_reason, old.created_by)
    then
      raise exception 'a sales account changes the follow-up only; price and content are the admin''s'
        using errcode = 'insufficient_privilege';
    end if;
    return new;
  end if;

  return new;
end;
$$;

drop trigger if exists properties_01_column_guard on public.properties;
create trigger properties_01_column_guard
  before update on public.properties
  for each row execute function public.unit_column_guard();

-- ============================================================================
-- §5 · clients: who may close a deal, who may move a client, and why
-- ============================================================================
create or replace function public.search_request_status_guard()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then return new; end if;

  if new.assigned_to is distinct from old.assigned_to
     and not public.has_cap('client.assign') then
    raise exception 'only an admin or the owner distributes a client'
      using errcode = 'insufficient_privilege';
  end if;

  if new.status is distinct from old.status then
    if new.status::text = 'won' and not public.has_cap('client.win') then
      raise exception 'a deal is marked done by an admin or the owner, not by the sales account'
        using errcode = 'insufficient_privilege';
    end if;
    if new.status::text = 'closed' and coalesce(length(btrim(new.close_reason)),0) < 3 then
      raise exception 'closing a client needs a written reason' using errcode = 'check_violation';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists search_requests_00_status_guard on public.search_requests;
create trigger search_requests_00_status_guard
  before update on public.search_requests
  for each row execute function public.search_request_status_guard();

-- the client screen needs the reason a client was closed, because the guide
-- makes it mandatory. CREATE OR REPLACE VIEW can only append a column, so it
-- goes at the end of the same list the screen already reads.
create or replace view public.v_clients as
select s.id, s.reference_code, s.full_name,
       case when public.is_admin() or (public.me() = 'sales' and s.assigned_to = auth.uid())
            then s.whatsapp_phone else null end as whatsapp_phone,
       s.deal, s.area, s.sector, s.budget_min, s.budget_max, s.beds_min, s.beds_max,
       s.pay_method, s.timing, s.note, s.status, s.assigned_to, s.responsible_id,
       s.next_step, s.next_step_due, s.distributed_at, s.created_at, s.updated_at,
       s.property_id, s.close_reason
from public.search_requests s
where public.is_admin() or (public.me() = 'sales' and s.assigned_to = auth.uid());
revoke all on public.v_clients from anon;
grant select on public.v_clients to authenticated;

-- ============================================================================
-- §6 · owner profiles: the number is not a list, it is a case
--
-- Before: `owner_profiles_staff_all` was `for all` to `is_staff()`, and sales
-- is staff. A sales account could read every owner's WhatsApp number, and
-- could write `verified_at` on an owner nobody had verified. The owner list is
-- the platform's asset; it is now read one unit at a time, and the read is
-- written to the log.
-- ============================================================================
drop policy if exists owner_profiles_staff_all on public.owner_profiles;
drop policy if exists owner_profiles_select_own on public.owner_profiles;

create policy owner_profiles_admin_all on public.owner_profiles
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy owner_profiles_self_read on public.owner_profiles
  for select to authenticated using (profile_id = auth.uid());

create or replace function public.owner_contact(p_property uuid)
returns table (owner_name text, whatsapp text)
language plpgsql security definer set search_path = public, pg_temp
as $$
declare v_owner uuid;
begin
  select p.owner_id into v_owner from public.properties p where p.id = p_property;
  if v_owner is null then return; end if;

  if not (public.is_admin()
          or (public.has_cap('owner_contact.reveal')
              and exists (select 1 from public.properties p
                           where p.id = p_property and p.responsible_id = auth.uid())))
  then
    return;
  end if;

  insert into public.audit_logs (actor_id, actor_role, app_role, action, entity, entity_id)
  values (auth.uid(), 'staff'::public.actor_role, public.me(),
          'reveal_owner_contact', 'properties', p_property::text);

  return query
    select pr.full_name, op.whatsapp_phone
      from public.profiles pr
      left join public.owner_profiles op on op.profile_id = pr.id
     where pr.id = v_owner;
end;
$$;

revoke all on function public.owner_contact(uuid) from public;
grant execute on function public.owner_contact(uuid) to authenticated;

-- ============================================================================
-- §7 · viewings: a sales account deletes his own future viewing, not history
-- ============================================================================
drop policy if exists viewings_admin_all on public.viewings;
drop policy if exists viewings_sales_own on public.viewings;

create policy viewings_admin_all on public.viewings
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy viewings_sales_read on public.viewings
  for select to authenticated using (
    public.me() = 'sales' and exists (
      select 1 from public.search_requests s
       where s.id = search_request_id and s.assigned_to = auth.uid()));

create policy viewings_sales_insert on public.viewings
  for insert to authenticated with check (
    public.has_cap('viewing.write_assigned')
    and created_by = auth.uid()
    and exists (select 1 from public.search_requests s
                 where s.id = search_request_id and s.assigned_to = auth.uid()));

create policy viewings_sales_update on public.viewings
  for update to authenticated
  using (public.me() = 'sales' and exists (
    select 1 from public.search_requests s
     where s.id = search_request_id and s.assigned_to = auth.uid()))
  with check (public.me() = 'sales' and exists (
    select 1 from public.search_requests s
     where s.id = search_request_id and s.assigned_to = auth.uid()));

-- a viewing that already happened is a record, not a mistake to clear
create policy viewings_sales_delete on public.viewings
  for delete to authenticated using (
    public.me() = 'sales'
    and scheduled_at > now()
    and exists (select 1 from public.search_requests s
                 where s.id = search_request_id and s.assigned_to = auth.uid()));

-- ============================================================================
-- §8 · money: a commission row is cancelled, never deleted
-- ============================================================================
revoke delete on public.internal_deals from authenticated;
drop policy if exists deals_owner_only on public.internal_deals;
create policy deals_owner_all on public.internal_deals
  for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- ============================================================================
-- §9 · intake: the admin can work an owner request, and every table is logged
--
-- Before: `owner_requests` had a policy `for all` but `authenticated` held only
-- SELECT and INSERT. The admin could see an owner's request and could not move
-- it, so the intake could only be worked by hand in the console.
-- ============================================================================
grant update on public.owner_requests to authenticated;

-- the log now covers what it was missing
create or replace function public.audit_row() returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
declare ar public.app_role := public.me();
        leg public.actor_role;
        rid text;
begin
  leg := case when ar in ('platform_owner','admin','sales') then 'staff'::public.actor_role
              else 'owner'::public.actor_role end;
  rid := coalesce(to_jsonb(new)->>'id', to_jsonb(new)->>'profile_id',
                  to_jsonb(new)->>'role', to_jsonb(old)->>'id',
                  to_jsonb(old)->>'profile_id', to_jsonb(old)->>'role', '');
  if tg_op = 'INSERT' then
    insert into public.audit_logs(actor_id, actor_role, app_role, action, entity, entity_id, after)
    values (auth.uid(), leg, ar, 'insert', tg_table_name, rid, to_jsonb(new));
    return new;
  elsif tg_op = 'UPDATE' then
    insert into public.audit_logs(actor_id, actor_role, app_role, action, entity, entity_id, before, after)
    values (auth.uid(), leg, ar, 'update', tg_table_name, rid, to_jsonb(old), to_jsonb(new));
    return new;
  else
    insert into public.audit_logs(actor_id, actor_role, app_role, action, entity, entity_id, before)
    values (auth.uid(), leg, ar, 'delete', tg_table_name, rid, to_jsonb(old));
    return old;
  end if;
end;
$$;

drop trigger if exists trg_audit_owner_profiles on public.owner_profiles;
create trigger trg_audit_owner_profiles after insert or update or delete on public.owner_profiles
  for each row execute function public.audit_row();

drop trigger if exists trg_audit_owner_requests on public.owner_requests;
create trigger trg_audit_owner_requests after insert or update or delete on public.owner_requests
  for each row execute function public.audit_row();

drop trigger if exists trg_audit_contact_consents on public.contact_consents;
create trigger trg_audit_contact_consents after insert or update or delete on public.contact_consents
  for each row execute function public.audit_row();

drop trigger if exists trg_audit_role_capabilities on public.role_capabilities;
create trigger trg_audit_role_capabilities after insert or update or delete on public.role_capabilities
  for each row execute function public.audit_row();

-- the log itself: append only, for every role, including a definer function
create or replace function public.audit_logs_immutable()
returns trigger language plpgsql as $$
begin
  raise exception 'the log is append-only: % is refused', tg_op
    using errcode = 'insufficient_privilege';
end $$;

drop trigger if exists audit_logs_00_immutable on public.audit_logs;
create trigger audit_logs_00_immutable
  before update or delete on public.audit_logs
  for each row execute function public.audit_logs_immutable();

-- ============================================================================
-- §10 · the team list a sales account may see (names, not phone numbers)
-- ============================================================================
create or replace view public.staff_directory as
select p.id, p.full_name, p.app_role, p.active, p.created_at
  from public.profiles p
 where public.is_staff();

revoke all on public.staff_directory from anon, authenticated;
grant select on public.staff_directory to authenticated;

-- ============================================================================
-- §11 · make sure the grants match the policies
-- (grants are the first gate; a policy without a grant is a screen that fails
-- with 42501 and looks like a bug in the page)
-- ============================================================================
grant select, insert, update on public.properties to authenticated;
revoke delete on public.properties from authenticated, anon;
grant select, insert, update on public.viewings to authenticated;
grant delete on public.viewings to authenticated;       -- narrowed by policy §7
grant select, insert, update on public.owner_profiles to authenticated;
revoke delete on public.owner_profiles from authenticated;
grant select, insert, update on public.internal_deals to authenticated;
revoke delete on public.internal_deals from authenticated;
-- the clients screen updates a row it found through v_clients; without this
-- grant the update fails with 42501 on any predicate that touches a column
grant select on public.search_requests to authenticated;
grant select on public.audit_logs to authenticated;
revoke update, delete on public.audit_logs from authenticated;

commit;


-- ============================================================================
-- §12 · the checks to run on a copy, signed in as each role
--
-- anon          : select * from public_properties          -> published rows only
-- customer      : select * from properties                 -> 0 rows
-- customer      : select * from v_clients                  -> 0 rows
-- unit_owner    : update properties set status='published' -> refused
-- unit_owner    : update properties set responsible_id=... -> refused (column guard)
-- unit_owner    : update properties set status='review'    -> allowed from draft/rejected
-- sales         : insert into properties (draft)           -> allowed, created_by=self
-- sales         : update properties set price=...          -> refused (column guard)
-- sales         : update properties set next_step=...      -> allowed on his own unit
-- sales         : update properties set status='published' -> refused (transition)
-- sales         : update search_requests set status='won'  -> refused
-- sales         : select * from owner_profiles             -> 0 rows
-- sales         : select * from owner_contact(<his unit>)  -> one row + one audit row
-- sales         : select * from owner_contact(<not his>)   -> 0 rows
-- admin         : update properties set status='published' -> allowed only from review
-- admin         : update profiles set app_role='admin' on a customer -> refused (§3)
-- admin         : update profiles set active=false on a sales      -> refused (§3)
-- admin         : update profiles set app_role='sales' on the owner -> refused (20261230000001)
-- admin         : update profiles set active=false on the owner     -> refused (20261230000001)
-- owner         : update profiles set app_role='sales' on himself, last owner -> refused (20261230000001)
-- owner         : update profiles set active=false on a sales       -> allowed
-- sales         : any request after profiles.active = false         -> 0 rows everywhere
-- owner         : delete from internal_deals               -> refused (grant revoked)
-- admin         : delete from internal_deals               -> refused (policy)
-- anyone        : update audit_logs / delete from audit_logs -> refused
-- anyone        : select * from role_capabilities          -> allowed (read only)
--
-- Then run the four screens (v25, v26, v27) as admin and as sales and confirm
-- nothing that worked yesterday now fails. §6 of the PDF lists what will look
-- different on purpose.
-- ============================================================================

-- ============================================================================
-- §13 · rollback
--   drop trigger  properties_00_transition_guard, properties_01_column_guard,
--                 search_requests_00_status_guard, audit_logs_00_immutable,
--                 trg_audit_owner_profiles, trg_audit_owner_requests,
--                 trg_audit_contact_consents, trg_audit_role_capabilities;
--   drop trigger profiles_00_role_guard; drop function profiles_role_guard();
--   drop function unit_transition_guard(), unit_column_guard(),
--                 search_request_status_guard(), audit_logs_immutable(),
--                 owner_contact(uuid), has_cap(text), is_active();
--   drop view staff_directory; drop table role_capabilities;
--   restore v_clients from 20261226000002 (the 23-column version).
--   and restore the policy set from 20261226000001 / 20261226000003 /
--   20261229000001 (units_admin_all, units_sales_read, viewings_admin_all,
--   viewings_sales_own, owner_profiles_staff_all, deals_owner_only) plus
--   `grant delete on public.internal_deals to authenticated`.
--   The enum values in §0 cannot be removed; leave them.
--   20261230000001 is untouched by this file and stays as it is.
-- ============================================================================
