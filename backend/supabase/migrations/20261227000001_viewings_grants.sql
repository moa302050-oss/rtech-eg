-- ============================================================================
-- R-TECH · the viewings door was locked for every role
--
-- Applied on the live project 2026-12-27, read back after each statement.
-- ============================================================================
--
-- What was wrong. Migration 20261226000001 line 149 revokes select on
-- public.search_requests from authenticated — v_clients is the only door to a
-- client — and the three policies on public.viewings written by
-- 20261226000003 each contain an `exists (select 1 from public.search_requests
-- …)` subquery. Postgres checks the caller's privilege on every table a policy
-- expression reads, so every statement against viewings failed for every role:
--
--   42501 permission denied for table search_requests
--
-- Select, insert, update and delete all failed, for admin, sales and unit
-- owner alike. A unit owner failed although his own policy never names a
-- client, because the planner resolves every policy for the command.
--
-- The fix is two grants and no policy change: the two columns those subqueries
-- actually read, and the delete privilege the two `for all` policies on
-- viewings already describe.

grant select (id, assigned_to) on public.search_requests to authenticated;
grant delete on public.viewings to authenticated;

-- What this does and does not expose:
--   * id and assigned_to only. whatsapp_phone and every other column of
--     search_requests stay unreadable; v_clients remains the only door to a
--     client's details, and it still returns a phone number only to an admin
--     or to the sales user that client is assigned to.
--   * RLS on search_requests still limits which rows those two columns can be
--     read from, so a sales user reads his own clients' ids and nobody else's.
--   * delete is the privilege; which rows may be deleted is still decided by
--     viewings_admin_all (admin) and viewings_sales_own (sales, his own
--     clients). A unit owner has no delete policy and still cannot delete.
