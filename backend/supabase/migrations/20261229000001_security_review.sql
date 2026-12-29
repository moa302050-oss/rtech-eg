-- R-TECH · full security review, 2026-12-29
--
-- The adversarial pass over every surface (public site, live/ routes, database,
-- storage, secrets) found six things that could be closed in the database
-- without changing what a screen does. Each one is written as before/after so
-- the next reader can see what the hole was.
--
--   1. TRUNCATE on every table was granted to service_role. A leaked service
--      key could not read a row (it has no SELECT), but it could empty every
--      table in the project. Revoked, with REFERENCES and TRIGGER.
--   2. next_search_reference() was executable by anon. It is SECURITY DEFINER,
--      so an anonymous visitor could ask the database for the next public code
--      and read the counter behind it. Revoked from every API role; the intake
--      trigger calls it as its owner.
--   3. app_role_of(uuid) was executable by anon and answered for any uuid, so
--      anyone could map a user id to his role. me() now carries the lookup and
--      is SECURITY DEFINER; the raw function is closed to the API roles.
--   4. profiles_guard let an admin set app_role = 'platform_owner', so an admin
--      account could promote itself into the role that reads internal_deals
--      (commission and closed deals). Only the platform owner can hand that
--      role on now.
--   5. profiles_guard let a user write his own phone_verified_at, the marker
--      staff read as "this number was checked". The platform sets it, not the
--      account.
--   6. owner_requests had no per-number ceiling, so the public form could write
--      unlimited rows (8 in one second, tested). It now carries the same
--      5-per-hour-per-number limit search_requests has had since 2026-12-26.
--      contact_consents gets a ceiling of 30 an hour per number for the same
--      reason: consent rows are the evidence for the fee step.

begin;

-- 1 ---------------------------------------------------------------------------
revoke truncate, references, trigger on all tables in schema public from service_role;
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;

-- 2 ---------------------------------------------------------------------------
revoke all on function public.next_search_reference() from public;
revoke all on function public.next_search_reference() from anon;
revoke all on function public.next_search_reference() from authenticated;

-- 3 ---------------------------------------------------------------------------
create or replace function public.me()
 returns public.app_role
 language sql
 stable
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
  select public.app_role_of(auth.uid())
$function$;

revoke all on function public.app_role_of(uuid) from public;
revoke all on function public.app_role_of(uuid) from anon;
revoke all on function public.app_role_of(uuid) from authenticated;

-- 4 and 5 --------------------------------------------------------------------
create or replace function public.profiles_guard()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
begin
  -- auth.uid() is null only for a direct database session (the console, a
  -- migration, the backup role): every API caller carries a JWT. Those are the
  -- two rules below; the console keeps the reach it always had.
  if auth.uid() is not null then
    if new.app_role is distinct from old.app_role or new.active is distinct from old.active then
      if not public.is_admin() then
        raise exception 'only the platform owner or an admin can change a role'
          using errcode = 'insufficient_privilege';
      end if;
      -- an admin may hand out admin and sales; only the owner hands on the owner
      if new.app_role = 'platform_owner' and not public.is_owner() then
        raise exception 'only the platform owner can hand over the platform owner role'
          using errcode = 'insufficient_privilege';
      end if;
    end if;

    if new.phone_verified_at is distinct from old.phone_verified_at and not public.is_staff() then
      raise exception 'the platform verifies a phone number; an account cannot verify itself'
        using errcode = 'insufficient_privilege';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$function$;

-- 6 ---------------------------------------------------------------------------
create or replace function public.owner_request_guard()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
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

  -- the same ceiling search_requests has carried since 2026-12-26
  if not public.consume_rate_limit('owner_request', coalesce(new.whatsapp_phone, ''), 5, 3600) then
    raise exception 'rate limit: too many owner requests from this number in the last hour'
      using errcode = 'check_violation';
  end if;

  new.tracking_code := public.next_owner_tracking_code();
  new.created_at    := now();
  new.updated_at    := now();
  return new;
end;
$function$;

create or replace function public.consent_guard()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
begin
  if not public.consume_rate_limit('contact_consent', coalesce(new.phone, ''), 30, 3600) then
    raise exception 'rate limit: too many consent rows from this number in the last hour'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$function$;

drop trigger if exists contact_consents_00_guard on public.contact_consents;
create trigger contact_consents_00_guard
  before insert on public.contact_consents
  for each row execute function public.consent_guard();

commit;
