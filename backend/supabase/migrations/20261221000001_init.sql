-- ============================================================================
-- R-TECH · initial schema
-- Source: Master Product Blueprint, final edition v1.0
--   section 11 (architecture and data)
--   section 12 (n8n / WhatsApp workflow rules)
--   section 13 (property states, immutable status history)
--
-- Tables named in section 11:
--   users / owner_profiles   -> profiles / owner_profiles
--   properties / property_media
--   property_status_history
--   owner_requests
--   contact_consents
--   internal_deals (restricted)
--   audit_logs
-- rate_limit_counters is supporting storage for the section-11 rate limits.
--
-- Nothing here is deployed. Run with `supabase db push` on a project owned by
-- the business; the service role key never goes to the front end.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- enums ----
-- Area and sector keys are the ones the live site already uses (site.js).
create type public.area_key as enum (
  'capital','mostakbal','newcairo','zayed','october','coast','sokhna','obour','shorouk');
create type public.sector_key as enum (
  'residential','commercial','admin','medical','hotel','coastal','industrial','land');
create type public.deal_kind as enum ('sale','rent');
create type public.price_period as enum ('total','monthly');
-- Section 13 property states.
create type public.property_status as enum (
  'draft','received','contacting','confirmed','published','paused','rejected','sold_rented');
create type public.owner_request_status as enum (
  'received','contacting','confirmed','published','rejected','closed');
create type public.consent_scope as enum ('fees','contact','policy','whatsapp');
create type public.actor_role as enum ('owner','staff','system');

-- --------------------------------------------------------------- tables ----
-- One row per authenticated user. `phone` is private: RLS keeps it to the
-- owner's own row and to staff, and no public view selects it.
create table public.profiles (
  id                uuid primary key references auth.users(id) on delete cascade,
  full_name         text,
  phone             text,
  phone_verified_at timestamptz,
  role              public.actor_role not null default 'owner',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint profiles_phone_e164 check (phone is null or phone ~ '^\+[1-9][0-9]{7,14}$')
);

create table public.owner_profiles (
  profile_id     uuid primary key references public.profiles(id) on delete cascade,
  whatsapp_phone text,
  -- Set only by the staff review step (blueprint section 9). Never self-declared.
  verified_at    timestamptz,
  verified_by    uuid references public.profiles(id),
  internal_note  text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.properties (
  id           uuid primary key default gen_random_uuid(),
  code         text not null unique,
  owner_id     uuid references public.profiles(id) on delete set null,
  status       public.property_status not null default 'draft',
  area         public.area_key not null,
  sector       public.sector_key not null,
  deal         public.deal_kind not null,
  unit_type    text not null,
  size_m2      numeric(8,2) not null check (size_m2 > 0),
  beds         smallint check (beds >= 0),
  baths        smallint check (baths >= 0),
  floor        smallint,
  year_built   smallint check (year_built between 1900 and 2100),
  price        numeric(14,2) not null check (price > 0),
  price_period public.price_period not null default 'total',
  district     text,
  compound     text,
  furnished    boolean not null default false,
  description  text,
  source       text not null default 'market' check (source in ('market','owner')),
  published_at timestamptz,
  created_by   uuid references public.profiles(id),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint properties_period_matches_deal check (
    (deal = 'rent' and price_period in ('monthly','total'))
    or (deal = 'sale' and price_period = 'total'))
);

create table public.property_media (
  id           uuid primary key default gen_random_uuid(),
  property_id  uuid not null references public.properties(id) on delete cascade,
  storage_path text not null,
  position     smallint not null default 0,
  mime_type    text,
  byte_size    integer check (byte_size is null or byte_size > 0),
  alt_ar       text,
  created_at   timestamptz not null default now(),
  unique (property_id, position)
);

-- Append only. Section 13: every transition has an actor, a time and a reason.
create table public.property_status_history (
  id          bigserial primary key,
  property_id uuid not null references public.properties(id) on delete cascade,
  from_status public.property_status,
  to_status   public.property_status not null,
  actor_id    uuid references public.profiles(id),
  actor_role  public.actor_role not null default 'system',
  reason      text,
  created_at  timestamptz not null default now()
);

-- Section 12 intake record: an owner form or WhatsApp message asking to list
-- a property. Receipt is not approval.
create table public.owner_requests (
  id               uuid primary key default gen_random_uuid(),
  tracking_code    text not null unique,
  idempotency_key  text not null unique,
  profile_id       uuid references public.profiles(id) on delete set null,
  full_name        text not null,
  whatsapp_phone   text not null,
  area             public.area_key,
  sector           public.sector_key,
  deal             public.deal_kind,
  unit_type        text,
  size_m2          numeric(8,2) check (size_m2 is null or size_m2 > 0),
  price            numeric(14,2) check (price is null or price > 0),
  district         text,
  compound         text,
  description      text,
  source           text not null default 'form' check (source in ('form','whatsapp')),
  status           public.owner_request_status not null default 'received',
  assigned_to      uuid references public.profiles(id),
  rejection_reason text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint owner_requests_phone_e164 check (whatsapp_phone ~ '^\+[1-9][0-9]{7,14}$')
);

create table public.contact_consents (
  id             uuid primary key default gen_random_uuid(),
  profile_id     uuid references public.profiles(id) on delete cascade,
  phone          text,
  scope          public.consent_scope not null,
  policy_version text not null,
  granted        boolean not null default true,
  source         text,
  property_code  text,
  granted_at     timestamptz not null default now(),
  revoked_at     timestamptz
);

-- Restricted: commissions and closed deals. RLS on, no policy for anon or
-- authenticated, so only the service role reaches it.
create table public.internal_deals (
  id          uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete set null,
  owner_id    uuid references public.profiles(id) on delete set null,
  deal        public.deal_kind not null,
  fee_percent numeric(5,2) check (fee_percent >= 0 and fee_percent <= 100),
  fee_amount  numeric(14,2) check (fee_amount >= 0),
  currency    text not null default 'EGP',
  closed_at   timestamptz,
  status      text not null default 'open' check (status in ('open','closed','cancelled')),
  notes       text,
  created_by  uuid references public.profiles(id),
  created_at  timestamptz not null default now()
);

create table public.audit_logs (
  id         bigserial primary key,
  actor_id   uuid,
  actor_role public.actor_role not null default 'system',
  action     text not null,
  entity     text not null,
  entity_id  text,
  before     jsonb,
  after      jsonb,
  ip         inet,
  created_at timestamptz not null default now()
);

-- Section 11 asks for rate limits on OTP and messages. Supabase Auth rate
-- limits OTP itself; this table covers the message and form paths we own.
create table public.rate_limit_counters (
  bucket       text not null,
  subject      text not null,
  window_start timestamptz not null,
  hits         integer not null default 0,
  primary key (bucket, subject, window_start)
);

create index properties_status_idx      on public.properties (status);
create index properties_area_sector_idx on public.properties (area, sector);
create index properties_owner_idx       on public.properties (owner_id);
create index media_property_idx         on public.property_media (property_id, position);
create index history_property_idx       on public.property_status_history (property_id, created_at desc);
create index owner_requests_status_idx  on public.owner_requests (status, created_at desc);
create index owner_requests_phone_idx   on public.owner_requests (whatsapp_phone);
create index consents_profile_idx       on public.contact_consents (profile_id, scope);
create index audit_entity_idx           on public.audit_logs (entity, entity_id, created_at desc);

-- ------------------------------------------------------------ functions ----
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'staff');
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Section 13: no silent status change. Every transition is written to the
-- append-only history with actor, time and reason.
create or replace function public.log_property_status()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_actor uuid := auth.uid();
  v_role  public.actor_role := case when auth.uid() is null then 'system' else 'owner' end;
begin
  if public.is_staff() then
    v_role := 'staff';
  end if;

  if tg_op = 'INSERT' then
    insert into public.property_status_history (property_id, from_status, to_status, actor_id, actor_role, reason)
    values (new.id, null, new.status, v_actor, v_role, 'created');
    if new.status = 'published' then
      new.published_at := coalesce(new.published_at, now());
    end if;
    return new;
  end if;

  if new.status is distinct from old.status then
    insert into public.property_status_history (property_id, from_status, to_status, actor_id, actor_role, reason)
    values (new.id, old.status, new.status, v_actor, v_role,
            nullif(current_setting('rtech.status_reason', true), ''));
    if new.status = 'published' then
      new.published_at := coalesce(new.published_at, now());
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.write_audit()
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

  insert into public.audit_logs (actor_id, actor_role, action, entity, entity_id, before, after)
  values (
    auth.uid(),
    v_role,
    lower(tg_op),
    tg_table_name,
    coalesce(case when tg_op = 'DELETE' then old.id else new.id end::text, null),
    case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end
  );
  return coalesce(new, old);
end;
$$;

-- Fixed-window counter. Returns true while the caller is inside the limit.
create or replace function public.consume_rate_limit(
  p_bucket text,
  p_subject text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_window timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_hits   integer;
begin
  insert into public.rate_limit_counters (bucket, subject, window_start, hits)
  values (p_bucket, p_subject, v_window, 1)
  on conflict (bucket, subject, window_start)
  do update set hits = public.rate_limit_counters.hits + 1
  returning hits into v_hits;

  return v_hits <= p_limit;
end;
$$;

-- Public read-back for an owner request, keyed by the tracking code the owner
-- was given. Nothing else about the request is exposed without staff rights.
create or replace function public.get_owner_request(p_tracking_code text)
returns table (
  tracking_code    text,
  status           public.owner_request_status,
  created_at       timestamptz,
  rejection_reason text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select r.tracking_code, r.status, r.created_at, r.rejection_reason
  from public.owner_requests r
  where r.tracking_code = p_tracking_code;
$$;

-- ------------------------------------------------------------- triggers ----
drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists owner_profiles_touch on public.owner_profiles;
create trigger owner_profiles_touch before update on public.owner_profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists properties_touch on public.properties;
create trigger properties_touch before update on public.properties
  for each row execute function public.touch_updated_at();

drop trigger if exists properties_status_log on public.properties;
create trigger properties_status_log before insert or update on public.properties
  for each row execute function public.log_property_status();

drop trigger if exists owner_requests_touch on public.owner_requests;
create trigger owner_requests_touch before update on public.owner_requests
  for each row execute function public.touch_updated_at();

drop trigger if exists properties_audit on public.properties;
create trigger properties_audit after insert or update or delete on public.properties
  for each row execute function public.write_audit();

drop trigger if exists owner_requests_audit on public.owner_requests;
create trigger owner_requests_audit after insert or update or delete on public.owner_requests
  for each row execute function public.write_audit();

drop trigger if exists internal_deals_audit on public.internal_deals;
create trigger internal_deals_audit after insert or update or delete on public.internal_deals
  for each row execute function public.write_audit();

-- A profile row for every new auth user; nothing sensitive is copied from the
-- client metadata except the name and phone the user typed.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    nullif(new.raw_user_meta_data->>'full_name', ''),
    nullif(new.raw_user_meta_data->>'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------------ RLS ----
alter table public.profiles               enable row level security;
alter table public.owner_profiles         enable row level security;
alter table public.properties             enable row level security;
alter table public.property_media         enable row level security;
alter table public.property_status_history enable row level security;
alter table public.owner_requests         enable row level security;
alter table public.contact_consents       enable row level security;
alter table public.internal_deals         enable row level security;
alter table public.audit_logs             enable row level security;
alter table public.rate_limit_counters    enable row level security;

-- profiles: the owner sees and edits only their own row; staff see all.
create policy profiles_select_own on public.profiles
  for select to authenticated using (id = auth.uid());
create policy profiles_select_staff on public.profiles
  for select to authenticated using (public.is_staff());
create policy profiles_update_own on public.profiles
  for update to authenticated using (id = auth.uid())
  with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));
create policy profiles_staff_all on public.profiles
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- owner_profiles: owner reads their own; only staff write.
create policy owner_profiles_select_own on public.owner_profiles
  for select to authenticated using (profile_id = auth.uid());
create policy owner_profiles_staff_all on public.owner_profiles
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- properties: public reads published rows only; an owner also reads their own
-- in any state; staff read and write everything.
create policy properties_select_published on public.properties
  for select to anon, authenticated using (status = 'published');
create policy properties_select_own on public.properties
  for select to authenticated using (owner_id = auth.uid());
create policy properties_staff_all on public.properties
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- property_media follows the property it belongs to.
create policy media_select_published on public.property_media
  for select to anon, authenticated using (
    exists (select 1 from public.properties p
            where p.id = property_id and p.status = 'published'));
create policy media_select_own on public.property_media
  for select to authenticated using (
    exists (select 1 from public.properties p
            where p.id = property_id and p.owner_id = auth.uid()));
create policy media_staff_all on public.property_media
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- status history: readable by the property owner and staff, written only by
-- the trigger (no insert/update/delete policy exists on purpose).
create policy history_select_own on public.property_status_history
  for select to authenticated using (
    exists (select 1 from public.properties p
            where p.id = property_id and p.owner_id = auth.uid()));
create policy history_select_staff on public.property_status_history
  for select to authenticated using (public.is_staff());

-- owner_requests: anyone may submit one; only its owner or staff may read it.
create policy owner_requests_insert_public on public.owner_requests
  for insert to anon, authenticated with check (
    status = 'received'
    and (profile_id is null or profile_id = auth.uid())
    and char_length(full_name) between 2 and 120
    and whatsapp_phone ~ '^\+[1-9][0-9]{7,14}$');
create policy owner_requests_select_own on public.owner_requests
  for select to authenticated using (profile_id = auth.uid());
create policy owner_requests_staff_all on public.owner_requests
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- contact_consents: the person consenting writes it; staff read.
create policy consents_insert_self on public.contact_consents
  for insert to anon, authenticated with check (profile_id is null or profile_id = auth.uid());
create policy consents_select_own on public.contact_consents
  for select to authenticated using (profile_id = auth.uid());
create policy consents_staff_read on public.contact_consents
  for select to authenticated using (public.is_staff());

-- internal_deals and rate_limit_counters: RLS with no policy. Service role only.
-- audit_logs: staff read, nothing writes through the API (the trigger does).
create policy audit_select_staff on public.audit_logs
  for select to authenticated using (public.is_staff());

-- ------------------------------------------------------- column grants ----
-- The phone column never leaves the row RLS already limits to its owner (or
-- staff). Everything else stays behind the policies above.
revoke all on public.profiles from anon, authenticated;
grant select (id, full_name, role, created_at) on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;
grant select on public.owner_profiles to authenticated;
grant select on public.properties to anon, authenticated;
grant select on public.property_media to anon, authenticated;
grant select on public.property_status_history to authenticated;
grant select on public.contact_consents to authenticated;
grant select on public.audit_logs to authenticated;
grant insert on public.owner_requests to anon, authenticated;
grant select on public.owner_requests to authenticated;
grant insert on public.contact_consents to anon, authenticated;
grant execute on function public.consume_rate_limit(text, text, integer, integer) to anon, authenticated;
grant execute on function public.get_owner_request(text) to anon, authenticated;

-- ---------------------------------------------------------------- views ----
-- The only shape the public site may read: published properties, no owner id,
-- no phone anywhere.
create view public.public_properties
with (security_invoker = true) as
select id, code, area, sector, deal, unit_type, size_m2, beds, baths, floor,
       year_built, price, price_period, district, compound, furnished,
       description, published_at
from public.properties
where status = 'published';

grant select on public.public_properties to anon, authenticated;

-- -------------------------------------------------------------- storage ----
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('property-media', 'property-media', false, 10485760,
        array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;

-- Private bucket: the site reads images through short-lived signed URLs
-- (section 11), never through a public object URL.
create policy property_media_staff_write on storage.objects
  for all to authenticated
  using (bucket_id = 'property-media' and public.is_staff())
  with check (bucket_id = 'property-media' and public.is_staff());
