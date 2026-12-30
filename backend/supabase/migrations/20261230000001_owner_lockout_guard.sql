-- ============================================================================
-- R-TECH · owner lockout guard, 2026-12-30
--
-- The hole: `profiles_admin_all` is `for all to authenticated using
-- (is_admin()) with check (is_admin())`, so an admin could update or delete
-- any profile row, the platform owner's included. `profiles_guard`
-- (20261229000001) stopped an admin from *promoting himself* into
-- platform_owner, and stopped a non-admin from touching app_role or active at
-- all, but it said nothing about a row that is already platform_owner:
--
--   * an admin could demote the owner to customer, sales or admin;
--   * an admin could set active = false on the owner;
--   * an admin could delete the owner's row, and the role lookup
--     (app_role_of -> coalesce(..., 'customer')) would then answer "customer"
--     for the owner's account: the business's own account out of its own
--     platform, with no way back except the SQL console.
--
-- platform_owner is the only role that reads internal_deals (commission and
-- closed deals) and the only role that can hand the role on, so losing it is
-- losing the platform.
--
-- What this file adds, for every API caller (auth.uid() is not null):
--
--   1. UPDATE, rule (a): a row whose current app_role is platform_owner can
--      only be updated by a platform owner. An admin can no longer change that
--      row's app_role, set active = false on it, or edit it at all.
--   2. UPDATE, rule (c): the last active platform_owner cannot be demoted or
--      deactivated, by anyone, including himself. Hand the role over first.
--   3. DELETE: a platform_owner row can only be deleted by a platform owner,
--      and never the last one (new BEFORE DELETE trigger).
--   4. INSERT: only a platform owner can create a row that is already
--      platform_owner (new BEFORE INSERT trigger) — the same handover rule
--      seen from the other side.
--
-- What still works, unchanged:
--   * the owner hands the role on, promotes and demotes admins and sales;
--   * an admin still creates admins and sales, and deactivates staff;
--   * a session with no JWT — the SQL console, a migration, the backup role, a
--     cascade from auth.users — keeps the reach it always had (the rules skip
--     it, as they already did in 20261229000001).
--
-- The rules are triggers, not policies, so they hold whichever policy let the
-- row through: a future `for all` policy cannot reopen them.
--
-- Applied to rtech-eg on 30 Dec 2026 and tested with real sign-ins (admin and
-- platform owner); results are in docs/HANDOVER.md.
-- ============================================================================

begin;

-- 1 and 2 -------------------------------------------------------------------
create or replace function public.profiles_guard()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
begin
  -- auth.uid() is null only for a direct database session (the console, a
  -- migration, the backup role, a cascade from auth.users): every API caller
  -- carries a JWT. Those are the rules below; the console keeps its reach.
  if auth.uid() is not null then
    -- (a) a platform_owner row belongs to the platform owner
    if old.app_role = 'platform_owner' and not public.is_owner() then
      raise exception 'only the platform owner can change the platform owner''s profile'
        using errcode = 'insufficient_privilege';
    end if;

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
      -- (c) the last active owner cannot be demoted or switched off
      if old.app_role = 'platform_owner'
         and (new.app_role is distinct from 'platform_owner' or new.active is false)
         and not exists (
           select 1 from public.profiles p
           where p.app_role = 'platform_owner' and p.active and p.id <> old.id)
      then
        raise exception 'cannot remove the last platform owner: hand the role to another account first'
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

-- 3 -------------------------------------------------------------------------
create or replace function public.profiles_delete_guard()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
begin
  if auth.uid() is not null and old.app_role = 'platform_owner' then
    if not public.is_owner() then
      raise exception 'only the platform owner can delete the platform owner''s profile'
        using errcode = 'insufficient_privilege';
    end if;
    if not exists (
      select 1 from public.profiles p
      where p.app_role = 'platform_owner' and p.active and p.id <> old.id)
    then
      raise exception 'cannot delete the last platform owner: hand the role to another account first'
        using errcode = 'insufficient_privilege';
    end if;
  end if;
  return old;
end;
$function$;

drop trigger if exists trg_profiles_delete_guard on public.profiles;
create trigger trg_profiles_delete_guard
  before delete on public.profiles
  for each row execute function public.profiles_delete_guard();

-- 4 -------------------------------------------------------------------------
create or replace function public.profiles_insert_guard()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
begin
  if auth.uid() is not null
     and new.app_role = 'platform_owner'
     and not public.is_owner() then
    raise exception 'only the platform owner can create a platform owner profile'
      using errcode = 'insufficient_privilege';
  end if;
  return new;
end;
$function$;

drop trigger if exists trg_profiles_insert_guard on public.profiles;
create trigger trg_profiles_insert_guard
  before insert on public.profiles
  for each row execute function public.profiles_insert_guard();

commit;
