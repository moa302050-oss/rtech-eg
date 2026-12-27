-- ============================================================================
-- R-TECH · an anonymous visitor may not read the base properties table
--
-- Found by an outside read-only check on 2026-12-27: the select policy WAS
-- status-filtered (only published rows came back), but the row that came back
-- carried every column, including the internal workflow columns the public
-- view exists to hide: owner_id, responsible_id, next_step, next_step_due,
-- review_reason, created_by, updated_by.
--
-- The public door is the view. The table needs a session.
-- ============================================================================

-- the base table: no anonymous access at all
revoke all on public.properties from anon;

-- the status filter now applies to signed-in readers only
drop policy if exists units_read_published on public.properties;
create policy units_read_published on public.properties for select to authenticated
  using (status = 'published');

-- the public view keeps working for visitors: it runs as its owner and its own
-- definition is what limits them (published rows, public columns only)
alter view public.public_properties set (security_invoker = false);
revoke truncate, references, trigger on public.public_properties from anon;
grant select on public.public_properties to anon, authenticated;

-- Verified from outside afterwards, with only the publishable key:
--   GET /rest/v1/properties            -> 401 permission denied
--   GET /rest/v1/properties?select=code,review_reason,next_step,owner_id -> 401
--   GET /rest/v1/public_properties     -> 200, 2 rows (RT-401, RT-403), and
--                                         RT-402 (in review) is not among them
--   GET /rest/v1/v_late, v_clients, search_requests, profiles, viewings -> 401
-- And signed in: sara (admin) still reads 3 units and 3 clients, karim (sales)
-- 2 published units and his own 2 clients, so the fix costs nothing inside.
