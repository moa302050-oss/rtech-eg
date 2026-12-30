-- ============================================================================
-- 20261231000002 · the owner's four gaps, closed
--
-- Follows 20261231000001 (capabilities, lockout, deactivation) and
-- 20261230000001 (owner row protection). Additive: nothing here redefines the
-- owner guard, and nothing removes a capability that already exists.
--
--   a. editing a published unit sends it back to review - including a photo
--      added or removed - and the unit owner can now actually edit his unit
--      while it is live (before, his update policy only matched draft/rejected,
--      so the edit silently did nothing)
--   b. the assignee stays the admin's decision: sales already cannot write
--      assigned_to (client.assign is not his), and the unit side gets the same
--      treatment
--   c. sales gets a real "awaiting close" state instead of a sentence: he
--      requests the close, admin or owner confirms it
--   d. deactivation reaches the one view that bypassed it (v_late runs with the
--      definer's rights) and the storage branch that only checked the folder
--
-- Run order: screens first (they already tolerate the old schema), then this.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- §0 · the new client state
--
-- Its own statement, outside the transaction below: PostgreSQL refuses to use
-- a value added in the same transaction that added it.
-- ---------------------------------------------------------------------------
alter type public.search_request_status add value if not exists 'closing_requested';

begin;

-- ---------------------------------------------------------------------------
-- §a · a published unit that changes goes back to review
-- ---------------------------------------------------------------------------
create or replace function public.unit_content_resets_review()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  -- a database session (console, migration, seed) is not policed
  if auth.uid() is null then return new; end if;
  -- the admin is the reviewer: his own correction does not need a second pass
  if public.is_admin() then return new; end if;

  if old.status::text in ('published','reserved')
     and new.status::text = old.status::text
     and row(new.code, new.area, new.sector, new.deal, new.unit_type,
             new.size_m2, new.beds, new.baths, new.floor, new.year_built,
             new.price, new.price_period, new.district, new.compound,
             new.furnished, new.description, new.source, new.owner_id)
         is distinct from
         row(old.code, old.area, old.sector, old.deal, old.unit_type,
             old.size_m2, old.beds, old.baths, old.floor, old.year_built,
             old.price, old.price_period, old.district, old.compound,
             old.furnished, old.description, old.source, old.owner_id)
  then
    new.status := 'review';
    new.published_at := null;
    new.review_reason := 'edited after publishing; the approval no longer matches the unit';
  end if;
  return new;
end;
$$;

drop trigger if exists properties_02_content_resets_review on public.properties;
create trigger properties_02_content_resets_review
  before update on public.properties
  for each row execute function public.unit_content_resets_review();

-- the same rule for the photos: they live in their own table, so a trigger
-- there is the only place that can see them
create or replace function public.property_media_resets_review()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
declare v_unit uuid;
begin
  if auth.uid() is null then return coalesce(new, old); end if;
  v_unit := coalesce(new.property_id, old.property_id);
  update public.properties
     set status = 'review',
         published_at = null,
         review_reason = 'photos changed after publishing; the approval no longer matches the unit'
   where id = v_unit
     and status::text in ('published','reserved')
     and not public.is_admin();
  return coalesce(new, old);
end;
$$;

drop trigger if exists property_media_00_resets_review on public.property_media;
create trigger property_media_00_resets_review
  after insert or update or delete on public.property_media
  for each row execute function public.property_media_resets_review();

-- the transition guard has to accept the reset it is about to see
create or replace function public.unit_transition_guard()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
declare v_from text := old.status::text;
        v_to   text := new.status::text;
begin
  if auth.uid() is null then return new; end if;
  if v_to = v_from then return new; end if;

  if public.me() = 'unit_owner' then
    if v_from in ('draft','rejected') and v_to = 'review' then
      return new;
    end if;
    raise exception 'a unit owner may only send a draft or a returned unit back to review'
      using errcode = 'insufficient_privilege';
  end if;

  if v_from in ('received','contacting','confirmed','closed') then
    if v_to not in ('review','draft') then
      raise exception 'a legacy unit state can only move to review or draft'
        using errcode = 'insufficient_privilege';
    end if;
    return new;
  end if;

  -- a live unit goes back to the queue when its content or its photos change
  if v_from in ('published','reserved') and v_to = 'review' then
    if not (public.is_admin()
            or public.has_cap('unit.edit_content')
            or old.owner_id = auth.uid()) then
      raise exception 'not your permission: send a published unit back to review'
        using errcode = 'insufficient_privilege';
    end if;
    new.published_at := null;
    return new;
  end if;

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
    new.published_at := now();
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

-- the unit owner may edit his unit while it is live, because the edit now costs
-- him a fresh review; the assignee and the follow-up stay the team's (§b)
drop policy if exists units_owner_update on public.properties;
create policy units_owner_update on public.properties
  for update to authenticated
  using (
    public.me() = 'unit_owner'
    and owner_id = auth.uid()
    and status::text in ('draft','rejected','published','reserved','paused')
  )
  with check (
    public.me() = 'unit_owner'
    and owner_id = auth.uid()
    and status::text in ('draft','rejected','review','published','reserved','paused')
  );

-- photos: a unit owner may manage the media of his own unit (he already holds
-- unit.media_write and the storage policy already allows his folder)
drop policy if exists media_owner_write on public.property_media;
create policy media_owner_write on public.property_media
  for all to authenticated
  using (
    exists (select 1 from public.properties p
             where p.id = property_media.property_id
               and p.owner_id = auth.uid()
               and p.status::text in ('draft','rejected','published','reserved','paused'))
  )
  with check (
    exists (select 1 from public.properties p
             where p.id = property_media.property_id
               and p.owner_id = auth.uid()
               and p.status::text in ('draft','rejected','published','reserved','paused'))
  );

-- ---------------------------------------------------------------------------
-- §b · the assignee is not a field sales can write
--
-- The client guard already refuses a change to assigned_to without
-- client.assign (sales does not have it). The unit side gets the same rule, and
-- both get it written down here so it survives a future policy rewrite.
-- ---------------------------------------------------------------------------
create or replace function public.unit_column_guard()
returns trigger
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null or public.is_admin() then return new; end if;

  -- nobody but the admin hands a unit to somebody
  if new.responsible_id is distinct from old.responsible_id
     and not public.has_cap('unit.assign') then
    raise exception 'only an admin or the owner gives a unit a responsible'
      using errcode = 'insufficient_privilege';
  end if;

  if public.me() = 'unit_owner' then
    if row(new.responsible_id, new.next_step, new.next_step_due, new.updated_by,
           new.code, new.created_by, new.source)
       is distinct from
       row(old.responsible_id, old.next_step, old.next_step_due, old.updated_by,
           old.code, old.created_by, old.source)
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
           new.created_by)
       is distinct from
       row(old.code, old.owner_id, old.area, old.sector, old.deal,
           old.unit_type, old.size_m2, old.beds, old.baths, old.floor,
           old.year_built, old.price, old.price_period, old.district,
           old.compound, old.furnished, old.description, old.source,
           old.created_by)
    then
      raise exception 'a sales account changes the follow-up only; price and content are the admin''s'
        using errcode = 'insufficient_privilege';
    end if;
    return new;
  end if;

  return new;
end;
$$;

-- unit.assign belongs to the admin and the owner, not to sales
insert into public.role_capabilities (role, capability, note)
select r.role, 'unit.assign',
       case when r.role in ('platform_owner','admin') then 'gives a unit a responsible' else null end
from (select distinct role from public.role_capabilities) r
on conflict (role, capability) do nothing;

-- ---------------------------------------------------------------------------
-- §c · "في انتظار الإغلاق": sales asks, admin or owner confirms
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
    -- the sales account may ask for the close; it may not walk it back to won
    if new.status::text = 'won' and old.status::text = 'closing_requested'
       and not public.has_cap('client.win') then
      raise exception 'the close is confirmed by an admin or the owner'
        using errcode = 'insufficient_privilege';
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
-- §d · deactivation reaches the view and the bucket
--
-- v_late is a plain view: it runs with its owner's rights, so the tables' RLS
-- never ran for it, and a deactivated account still saw its follow-up rows.
-- ---------------------------------------------------------------------------
create or replace view public.v_late as
 SELECT 'unit'::text AS kind,
    p.id,
    p.code,
    p.status::text AS state,
    p.responsible_id,
    pr.full_name AS responsible,
    p.next_step,
    p.next_step_due,
        CASE
            WHEN p.responsible_id IS NULL THEN 'no responsible'::text
            WHEN p.next_step IS NULL THEN 'no next step'::text
            WHEN p.next_step_due IS NULL THEN 'no due date'::text
            ELSE 'overdue'::text
        END AS why
   FROM properties p
     LEFT JOIN profiles pr ON pr.id = p.responsible_id
  WHERE public.is_staff()
    AND (p.status::text <> ALL (ARRAY['closed'::text, 'sold_rented'::text]))
    AND (p.responsible_id IS NULL OR p.next_step IS NULL OR p.next_step_due IS NULL OR p.next_step_due < now())
    AND (is_admin() OR p.responsible_id = auth.uid() OR p.owner_id = auth.uid())
UNION ALL
 SELECT 'client'::text AS kind,
    s.id,
    s.reference_code AS code,
    s.status::text AS state,
    s.responsible_id,
    pr.full_name AS responsible,
    s.next_step,
    s.next_step_due,
        CASE
            WHEN s.responsible_id IS NULL THEN 'no responsible'::text
            WHEN s.next_step IS NULL THEN 'no next step'::text
            WHEN s.next_step_due IS NULL THEN 'no due date'::text
            ELSE 'overdue'::text
        END AS why
   FROM search_requests s
     LEFT JOIN profiles pr ON pr.id = s.responsible_id
  WHERE public.is_staff()
    AND (s.status::text <> ALL (ARRAY['closed'::text, 'won'::text]))
    AND (s.responsible_id IS NULL OR s.next_step IS NULL OR s.next_step_due IS NULL OR s.next_step_due < now())
    AND (is_admin() OR s.responsible_id = auth.uid() OR s.assigned_to = auth.uid());

revoke all on public.v_late from anon;
grant select on public.v_late to authenticated;

-- the storage branch that only asked "is this your folder?" now also asks
-- whether the account is still on
drop policy if exists property_media_owner_write on storage.objects;
create policy property_media_owner_write on storage.objects
  for all to authenticated
  using (
    bucket_id = 'property-media'
    and (storage.foldername(name))[1] = (auth.uid())::text
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.active)
  )
  with check (
    bucket_id = 'property-media'
    and (storage.foldername(name))[1] = (auth.uid())::text
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.active)
  );

-- ---------------------------------------------------------------------------
-- §e · the state list the screens read
-- ---------------------------------------------------------------------------
insert into public.role_capabilities (role, capability, note)
select r.role, 'client.request_close',
       case when r.role in ('platform_owner','admin','sales') then 'asks for the close; the admin confirms it' else null end
from (select distinct role from public.role_capabilities) r
on conflict (role, capability) do nothing;

commit;

-- ============================================================================
-- checks (each inside a transaction that is rolled back)
--
-- unit owner   : edit the price of a published unit -> status becomes review
-- unit owner   : add a photo to a published unit   -> status becomes review
-- sales        : edit the price of a unit          -> refused (column guard)
-- sales        : change responsible_id             -> refused (no unit.assign)
-- admin        : edit the price of a published unit-> stays published
-- sales        : set a client to closing_requested -> allowed, reason required
-- sales        : closing_requested -> won          -> refused
-- admin        : closing_requested -> won          -> allowed
-- deactivated  : v_late returns 0 rows
-- ============================================================================
