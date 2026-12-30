-- ============================================================================
-- 20261231000003 · the addendum's four points
--
-- Follows 20261231000001 (capabilities) and 20261231000002 (the four gaps).
-- Additive again: no policy is removed, and the owner guard from 20261230000001
-- is not touched.
--
--   1. a deactivated account loses its sessions, not only its rows
--   2. a close request that is returned needs a written reason
--   3. the function the addendum calls contact_owner exists under that name
--   4. the public listing is the proof for the review reset: the public view
--      reads status = 'published' only, so a reset to 'review' removes the unit
--      from it and re-approval puts it back
-- ============================================================================
begin;

-- ---------------------------------------------------------------------------
-- §1 · deactivation kills the sessions
--
-- Two things are needed and they are different:
--   - the refresh tokens go, so the account cannot mint a new access token;
--   - the account is banned at the auth layer, so a sign-in is refused.
-- An access token already issued keeps working until it expires, which is why
-- every read and write also re-checks active: me(), is_staff(), has_cap() and
-- the views all do. The two together are what "access everywhere, now" means.
-- ---------------------------------------------------------------------------
create or replace function public.profiles_kill_sessions()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if new.active is not distinct from old.active then return new; end if;

  if new.active is false then
    delete from auth.refresh_tokens where user_id = new.id::text;
    update auth.users set banned_until = now() + interval '100 years' where id = new.id;
  else
    update auth.users set banned_until = null where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_02_kill_sessions on public.profiles;
create trigger profiles_02_kill_sessions
  after update of active on public.profiles
  for each row execute function public.profiles_kill_sessions();

-- ---------------------------------------------------------------------------
-- §2 · returning a close request needs a written reason
--
-- Sales asks, admin or owner answers: "تمت الصفقة" or back to the negotiation
-- with the reason written down. A silent return is the same defect as a silent
-- rejection.
-- ---------------------------------------------------------------------------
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
    if new.status::text in ('closed','closing_requested')
       and coalesce(length(btrim(new.close_reason)),0) < 3 then
      raise exception 'closing a client needs a written reason' using errcode = 'check_violation';
    end if;
    if new.status::text = 'won' and old.status::text = 'closing_requested'
       and not public.has_cap('client.win') then
      raise exception 'the close is confirmed by an admin or the owner'
        using errcode = 'insufficient_privilege';
    end if;
    -- a returned close request carries the reason back to the sales account
    if old.status::text = 'closing_requested'
       and new.status::text not in ('won','closing_requested','closed')
       and coalesce(length(btrim(new.close_reason)),0) < 3 then
      raise exception 'returning a close request needs a written reason'
        using errcode = 'check_violation';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists search_requests_00_status_guard on public.search_requests;
create trigger search_requests_00_status_guard
  before update on public.search_requests
  for each row execute function public.search_request_status_guard();

-- ---------------------------------------------------------------------------
-- §3 · the name the addendum uses
-- ---------------------------------------------------------------------------
create or replace function public.contact_owner(p_property uuid)
returns table (owner_name text, whatsapp text)
language sql
stable
security definer set search_path = public, pg_temp
as $$
  select * from public.owner_contact(p_property);
$$;

revoke all on function public.contact_owner(uuid) from public;
grant execute on function public.contact_owner(uuid) to authenticated;

commit;

-- ============================================================================
-- checks (rolled back): deactivated account, then
--   storage upload / read / delete -> refused
--   v_clients, v_late               -> 0 rows
--   contact_owner                   -> 0 rows
--   refresh tokens for that user    -> 0
-- and the close request: return without a reason -> refused
-- ============================================================================
