-- ============================================================================
-- R-TECH · search_requests (demand side)
--
-- Addition beyond blueprint section 11, requested by the business on
-- 2026-12-21: section 11 names owner_requests only, which is the supply side
-- (an owner submitting a unit). A buyer or tenant asking for what they want
-- is a different record with a different reviewer and follow-up, so it gets
-- its own table instead of being folded into owner_requests.
--
-- Same protections as the rest of the schema: RLS, no phone in any public
-- read, a consent row when the box is ticked, a rate limit on submit, and an
-- append-only status history with actor, time and reason.
-- ============================================================================

create type public.search_request_status as enum (
  'received','contacting','matched','closed','cancelled');

create table public.search_requests (
  id              uuid primary key default gen_random_uuid(),
  -- Public handle the site already issues, e.g. RT-Q-0001.
  reference_code  text not null unique,
  idempotency_key text not null unique,
  profile_id      uuid references public.profiles(id) on delete set null,
  full_name       text not null,
  whatsapp_phone  text not null,
  deal            public.deal_kind not null default 'sale',
  area            public.area_key,
  sector          public.sector_key,
  budget_min      numeric(14,2) check (budget_min is null or budget_min >= 0),
  budget_max      numeric(14,2) check (budget_max is null or budget_max >= 0),
  beds_min        smallint check (beds_min is null or beds_min >= 0),
  beds_max        smallint check (beds_max is null or beds_max >= 0),
  pay_method      text,
  timing          text,
  note            text,
  status          public.search_request_status not null default 'received',
  assigned_to     uuid references public.profiles(id),
  close_reason    text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint search_requests_phone_e164 check (whatsapp_phone ~ '^\+[1-9][0-9]{7,14}$'),
  constraint search_requests_reference check (reference_code ~ '^RT-Q-[0-9]{4,}$'),
  constraint search_requests_budget_order check (
    budget_min is null or budget_max is null or budget_min <= budget_max),
  constraint search_requests_beds_order check (
    beds_min is null or beds_max is null or beds_min <= beds_max)
);

create table public.search_request_status_history (
  id          bigserial primary key,
  request_id  uuid not null references public.search_requests(id) on delete cascade,
  from_status public.search_request_status,
  to_status   public.search_request_status not null,
  actor_id    uuid references public.profiles(id),
  actor_role  public.actor_role not null default 'system',
  reason      text,
  created_at  timestamptz not null default now()
);

create index search_requests_status_idx on public.search_requests (status, created_at desc);
create index search_requests_phone_idx  on public.search_requests (whatsapp_phone);
create index search_requests_area_idx   on public.search_requests (area, sector);
create index search_history_idx         on public.search_request_status_history (request_id, created_at desc);

-- A consent row may point at either side of the market.
alter table public.contact_consents
  add column search_request_code text;

-- ---------------------------------------------------------------- number ----
-- Sequential public handle, RT-Q-0001 style. Not a sequence default so the
-- prefix and padding stay in one place.
create or replace function public.next_search_reference()
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_next integer;
begin
  select coalesce(max(substring(reference_code from 6)::integer), 0) + 1
    into v_next
  from public.search_requests
  where reference_code ~ '^RT-Q-[0-9]+$';

  return 'RT-Q-' || lpad(v_next::text, 4, '0');
end;
$$;

-- ------------------------------------------------------------- triggers ----
create or replace function public.search_request_defaults()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_role public.actor_role := case when auth.uid() is null then 'system' else 'owner' end;
begin
  if public.is_staff() then
    v_role := 'staff';
  end if;

  if tg_op = 'INSERT' then
    if new.reference_code is null or new.reference_code = '' then
      new.reference_code := public.next_search_reference();
    end if;
    -- Section 11 rate limit, applied where the row is created.
    if not public.consume_rate_limit('search_request', new.whatsapp_phone, 5, 3600) then
      raise exception 'rate limit: too many search requests from this number in the last hour'
        using errcode = 'check_violation';
    end if;
    insert into public.search_request_status_history (request_id, from_status, to_status, actor_id, actor_role, reason)
    values (new.id, null, new.status, auth.uid(), v_role, 'created');
    return new;
  end if;

  new.updated_at := now();
  if new.status is distinct from old.status then
    insert into public.search_request_status_history (request_id, from_status, to_status, actor_id, actor_role, reason)
    values (new.id, old.status, new.status, auth.uid(), v_role,
            nullif(current_setting('rtech.status_reason', true), ''));
  end if;
  return new;
end;
$$;

create trigger search_requests_before
  before insert or update on public.search_requests
  for each row execute function public.search_request_defaults();

create trigger search_requests_audit
  after insert or update or delete on public.search_requests
  for each row execute function public.write_audit();

-- ------------------------------------------------------- public read-back ----
-- The reference code is the handle the person was given; nothing else about
-- the row is exposed without staff rights.
create or replace function public.get_search_request(p_reference_code text)
returns table (
  reference_code text,
  status         public.search_request_status,
  created_at     timestamptz,
  close_reason   text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select r.reference_code, r.status, r.created_at, r.close_reason
  from public.search_requests r
  where r.reference_code = p_reference_code;
$$;

-- ------------------------------------------------------------------ RLS ----
alter table public.search_requests enable row level security;
alter table public.search_request_status_history enable row level security;

create policy search_requests_insert_public on public.search_requests
  for insert to anon, authenticated with check (
    status = 'received'
    and (profile_id is null or profile_id = auth.uid())
    and char_length(full_name) between 2 and 120
    and whatsapp_phone ~ '^\+[1-9][0-9]{7,14}$');
create policy search_requests_select_own on public.search_requests
  for select to authenticated using (profile_id = auth.uid());
create policy search_requests_staff_all on public.search_requests
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy search_history_select_own on public.search_request_status_history
  for select to authenticated using (
    exists (select 1 from public.search_requests r
            where r.id = request_id and r.profile_id = auth.uid()));
create policy search_history_select_staff on public.search_request_status_history
  for select to authenticated using (public.is_staff());

grant insert on public.search_requests to anon, authenticated;
grant select on public.search_requests to authenticated;
grant select on public.search_request_status_history to authenticated;
grant execute on function public.get_search_request(text) to anon, authenticated;
