-- ============================================================================
-- 20261231000004 · two capability rows were seeded for every role
--
-- 20261231000002 added unit.assign and client.request_close with an insert that
-- ran for each role in the table, so has_cap() answered yes for sales too. The
-- capability has to exist only for the roles that hold it; otherwise the named
-- refusal never fires and the policy is left doing the work alone.
-- ============================================================================
begin;

delete from public.role_capabilities
 where capability = 'unit.assign'
   and role not in ('platform_owner','admin');

delete from public.role_capabilities
 where capability = 'client.request_close'
   and role not in ('platform_owner','admin','sales');

update public.role_capabilities set note = 'gives a unit a responsible'
 where capability = 'unit.assign';
update public.role_capabilities set note = 'asks for the close; the admin confirms it or returns it with a reason'
 where capability = 'client.request_close';

commit;

-- checks: has_cap('unit.assign') is true for the owner and the admin, false for
-- sales and the unit owner; has_cap('client.request_close') is true for sales.
