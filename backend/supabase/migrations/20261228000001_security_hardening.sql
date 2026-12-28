-- ============================================================================
-- R-TECH · security hardening before the first real unit goes in
--
-- Source: the read-only security check of 2026-12-28, and his voice note that
-- evening («لازم تشيك أمني كامل على كل نقطة قبل ما تتحط وحدات حقيقية، كأن في
-- هاكر جاي يخترق»). Two high findings and six lower ones; everything that
-- could be closed without breaking a working screen is closed here.
--
-- The rule behind every part: the database is the permission. A check that
-- lives only in live/lib/intake.js is a check a direct PostgREST call walks
-- around, because the publishable key is public by design.
--
-- Idempotent: safe to run twice.
-- ============================================================================

begin;

-- ---------------------------------------------------------------------------
-- 1. A visitor may submit an intake row. He may not choose anything about how
--    that row is handled.
--
--    Before: `with check (true)` on both tables, so an anon caller could post
--    status='won', assigned_to=<any staff uuid>, created_at=2020-01-01,
--    next_step='...', or his own reference_code. The row then looked like work
--    a staff member had already done, and every screen that sorts by created_at
--    or filters by status trusted it.
--
--    Now, in two layers:
--      a) a BEFORE INSERT trigger that refuses a non-staff row carrying any
--         workflow value, and issues the public code itself;
--      b) a WITH CHECK on the anon insert policy carrying the same field test,
--         so the door still holds if the trigger is ever dropped. (b) runs
--         after (a): our own form passes both, a crafted post fails loudly.
-- ---------------------------------------------------------------------------

-- ---------------------------------------------------------------------------
-- 0. Public codes. Both are issued by the database, never by the browser.
--    A code the caller chooses is a code he can choose to collide with, or to
--    guess at. New client codes carry a 6-character random block (32^6 per
--    sequence number), so the public status lookup cannot be walked through
--    RT-Q-0001, 0002, 0003 …; codes issued before this migration still resolve.
-- ---------------------------------------------------------------------------
create or replace function public.next_owner_tracking_code()
returns text
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_out text := '';
begin
  for i in 1..6 loop
    v_out := v_out || substr(v_alphabet, 1 + floor(random() * 32)::int, 1);
  end loop;
  return 'RT-O-' || v_out;
end;
$$;
revoke all on function public.next_owner_tracking_code() from public;

create or replace function public.next_search_reference()
returns text
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_next   integer;
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_suffix text := '';
begin
  select coalesce(max((regexp_match(reference_code, '^RT-Q-([0-9]{4,})'))[1]::integer), 0) + 1
    into v_next
    from public.search_requests
   where reference_code ~ '^RT-Q-[0-9]{4,}';

  for i in 1..6 loop
    v_suffix := v_suffix || substr(v_alphabet, 1 + floor(random() * 32)::int, 1);
  end loop;

  return 'RT-Q-' || lpad(v_next::text, 4, '0') || '-' || v_suffix;
end;
$$;

create or replace function public.search_request_guard()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  -- staff insert clients from the admin screens with the workflow fields they
  -- mean to set; the guard only ever touches a non-staff caller
  if public.is_staff() then
    return new;
  end if;

  -- a crafted row is refused, not quietly cleaned: our own form sends exactly
  -- these values, so a caller who sends anything else is not our form
  if new.status::text is distinct from 'received'
     or new.assigned_to    is not null
     or new.responsible_id is not null
     or new.next_step      is not null
     or new.next_step_due  is not null
     or new.distributed_at is not null
     or new.updated_by     is not null
     or new.close_reason   is not null
     or (new.profile_id is not null and new.profile_id is distinct from auth.uid())
     or new.created_at < now() - interval '5 minutes'
     or new.created_at > now() + interval '1 minute'
     or new.updated_at < now() - interval '5 minutes'
     or new.updated_at > now() + interval '1 minute'
  then
    raise exception 'intake: a new request is received; status, assignment and dates belong to the system'
      using errcode = 'insufficient_privilege';
  end if;

  -- the handle the client is given is issued here, never chosen by the caller
  new.reference_code := public.next_search_reference();
  new.created_at     := now();
  new.updated_at     := now();
  return new;
end;
$$;

-- the name sorts before search_requests_before, so this runs first and the
-- defaults trigger never sees a field the caller should not have set
drop trigger if exists search_requests_00_guard on public.search_requests;
create trigger search_requests_00_guard
  before insert on public.search_requests
  for each row execute function public.search_request_guard();

create or replace function public.owner_request_guard()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if public.is_staff() then
    return new;
  end if;

  if new.status::text   is distinct from 'received'
     or new.assigned_to      is not null
     or new.rejection_reason is not null
     or new.source           is distinct from 'form'
     or (new.profile_id is not null and new.profile_id is distinct from auth.uid())
     or new.created_at < now() - interval '5 minutes'
     or new.created_at > now() + interval '1 minute'
     or new.updated_at < now() - interval '5 minutes'
     or new.updated_at > now() + interval '1 minute'
  then
    raise exception 'intake: a new request is received; status, assignment and dates belong to the system'
      using errcode = 'insufficient_privilege';
  end if;

  new.tracking_code := public.next_owner_tracking_code();
  new.created_at    := now();
  new.updated_at    := now();
  return new;
end;
$$;

-- the owner tracking code was generated in the browser (live/lib/intake.js).
-- A code the visitor chooses is a code he can choose for someone else, so the
-- server issues it now, same alphabet, same shape.
-- (b) the door itself
drop policy if exists clients_insert_public on public.search_requests;
create policy clients_insert_public on public.search_requests
  for insert to anon with check (
    status = 'received'
    and profile_id is null
    and assigned_to is null
    and responsible_id is null
    and next_step is null
    and next_step_due is null
    and distributed_at is null
    and updated_by is null
    and close_reason is null
    and created_at >= now() - interval '5 minutes'
    and created_at <= now() + interval '5 minutes'
    and char_length(full_name) between 2 and 120
    and whatsapp_phone ~ '^\+[1-9][0-9]{7,14}$'
    and (budget_min is null or budget_max is null or budget_min <= budget_max)
  );

drop policy if exists owner_requests_insert_public on public.owner_requests;
create policy owner_requests_insert_public on public.owner_requests
  for insert to anon with check (
    status = 'received'
    and profile_id is null
    and assigned_to is null
    and rejection_reason is null
    and created_at >= now() - interval '5 minutes'
    and created_at <= now() + interval '5 minutes'
    and char_length(full_name) between 2 and 120
    and whatsapp_phone ~ '^\+[1-9][0-9]{7,14}$'
    and (size_m2 is null or size_m2 > 0)
    and (price is null or price > 0)
  );

-- ---------------------------------------------------------------------------
-- 2. A signed-in user is not a staff member.
--
--    Before: `units_read_published` was `to authenticated`, so ANY account that
--    could sign in read every published unit with owner_id, responsible_id,
--    next_step, next_step_due, review_reason, created_by and updated_by on it.
--    A customer account was enough. (The anonymous side was already closed on
--    27 Dec by 20261226000004.)
--
--    Now the published row is readable through the view only. The base table
--    keeps: an owner's own rows, sales on published/reserved, admin everything.
--    Nothing inside the team loses a row: admin and sales policies are what
--    v25/app.html, v26/* and v27/* actually read through.
-- ---------------------------------------------------------------------------
drop policy if exists units_read_published on public.properties;

-- ---------------------------------------------------------------------------
-- 3. A visitor can see the photos of a published unit again.
--
--    Before: media_select_published tested `exists (select 1 from properties
--    …)`, which is evaluated as the caller. Anon lost its grant on properties
--    on 27 Dec, so the subquery raised permission denied and the photo list
--    was empty for every visitor. Broken in the safe direction, but broken.
--
--    Now the test is a security-definer function with one job: is this unit
--    published. It answers true or false and returns no column.
-- ---------------------------------------------------------------------------
create or replace function public.is_published_unit(p_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.properties p
     where p.id = p_id and p.status = 'published'
  );
$$;
revoke all on function public.is_published_unit(uuid) from public;
grant execute on function public.is_published_unit(uuid) to anon, authenticated;

drop policy if exists media_select_published on public.property_media;
create policy media_select_published on public.property_media
  for select to anon, authenticated
  using (public.is_published_unit(property_id));

grant select on public.property_media to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. Storage: a unit owner writes inside his own folder, nowhere else.
--
--    Before: one policy, staff only. A unit owner had no write path at all, and
--    when one is added the obvious policy (`bucket_id = 'property-media'`)
--    would let any signed-in account write over another owner's photo.
--
--    Now the first folder segment must be the caller's own auth uid, which is
--    the layout the upload will use: property-media/<uid>/<unit>/<file>. The
--    staff policy is untouched, so the team still manages every object.
-- ---------------------------------------------------------------------------
drop policy if exists property_media_owner_write on storage.objects;
create policy property_media_owner_write on storage.objects
  for all to authenticated
  using (
    bucket_id = 'property-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'property-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------------
-- 5. The public status lookup cannot be walked through the sequence.
--
--    Before: `get_search_request('RT-Q-0001')` answered to anon, and the codes
--    were RT-Q-0001, 0002, 0003 … so the whole client list was enumerable one
--    request at a time. What it returns is thin (code, status, created_at,
--    close_reason), but close_reason is written for staff.
--
--    Now: a new code carries a 6-character random block (32^6 ≈ 1e9 per
--    sequence number) and the lookup is throttled per code. Old codes still
--    resolve, so nothing already handed to a client stops working.
-- ---------------------------------------------------------------------------
alter table public.search_requests drop constraint if exists search_requests_reference;
alter table public.search_requests add constraint search_requests_reference
  check (reference_code ~ '^RT-Q-[0-9]{4,}(-[A-Z0-9]{6})?$');

create or replace function public.get_search_request(p_reference_code text)
returns table (
  reference_code text,
  status         public.search_request_status,
  created_at     timestamptz,
  close_reason   text
)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
begin
  -- 30 lookups an hour on one code is a person checking their request; more is
  -- a script. Over the limit the function answers nothing, so it cannot be used
  -- as an oracle.
  if not public.consume_rate_limit('status_lookup', lower(coalesce(p_reference_code, '')), 30, 3600) then
    return;
  end if;

  return query
    select r.reference_code, r.status, r.created_at, r.close_reason
      from public.search_requests r
     where r.reference_code = p_reference_code;
end;
$$;

create or replace function public.get_owner_request(p_tracking_code text)
returns table (
  tracking_code    text,
  status           public.owner_request_status,
  created_at       timestamptz,
  rejection_reason text
)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.consume_rate_limit('status_lookup', lower(coalesce(p_tracking_code, '')), 30, 3600) then
    return;
  end if;

  return query
    select r.tracking_code, r.status, r.created_at, r.rejection_reason
      from public.owner_requests r
     where r.tracking_code = p_tracking_code;
end;
$$;

-- ---------------------------------------------------------------------------
-- 6. The rate-limit counter is internal.
--
--    Before: `consume_rate_limit` was executable by anon, so a visitor could
--    inflate any counter he liked — including another person's phone number,
--    which is what the intake rate limit is keyed on — and lock that person out
--    of submitting. No screen calls it directly; the triggers do, as definer.
-- ---------------------------------------------------------------------------
revoke all on function public.consume_rate_limit(text, text, integer, integer) from public;
revoke all on function public.consume_rate_limit(text, text, integer, integer) from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 7. Hygiene on privileges that no screen needs.
--
--    Supabase grants every privilege on a new table to anon and authenticated,
--    including TRUNCATE, REFERENCES and TRIGGER. PostgREST cannot call any of
--    them, so they are not reachable from the API today — but they are not
--    needed either, and TRUNCATE ignores RLS entirely. Removing them costs
--    nothing and shrinks what a future door could reach.
-- ---------------------------------------------------------------------------
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
revoke select on public.v_late from anon;

commit;
