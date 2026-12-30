// R-TECH · the console's copy of the permission table.
//
// The database is the authority: role_capabilities holds the matrix and
// has_cap() answers for one account. This module reads the same table, so a
// screen asks "may this account approve a unit" instead of "is this account an
// admin".
//
// It also carries the same matrix as a fallback, so the console can be deployed
// BEFORE the migration lands and still behave: if the table is not there yet
// (or the read fails), the screens fall back to the list below and keep
// working. Both lists are generated from
// backend/supabase/migrations/20261231000001_staff_capabilities_and_lockout_guard.sql
// and must be regenerated if that file changes.
const FALLBACK = {
  platform_owner: ['unit.view_all', 'unit.view_assigned', 'unit.view_own', 'unit.create', 'unit.edit_content', 'unit.edit_workflow', 'unit.approve', 'unit.reject', 'unit.pause', 'unit.close', 'unit.delete', 'unit.media_write', 'unit.assign', 'owner_request.view', 'owner_request.assign', 'owner_request.reject', 'owner_request.delete', 'owner_contact.reveal', 'owner_verify', 'client.view_all', 'client.view_assigned', 'client.edit_assigned', 'client.assign', 'client.win', 'client.request_close', 'client.phone_all', 'client.phone_assigned', 'client.delete', 'viewing.view_all', 'viewing.view_assigned', 'viewing.write_assigned', 'viewing.delete', 'deal.view', 'deal.write', 'staff.view', 'staff.manage', 'staff.deactivate', 'account.revoke_effective', 'log.view', 'settings.rates', 'settings.areas', 'settings.company', 'data.export'],
  admin: ['unit.view_all', 'unit.view_assigned', 'unit.view_own', 'unit.create', 'unit.edit_content', 'unit.edit_workflow', 'unit.approve', 'unit.reject', 'unit.pause', 'unit.close', 'unit.media_write', 'unit.assign', 'owner_request.view', 'owner_request.assign', 'owner_request.reject', 'owner_contact.reveal', 'owner_verify', 'client.view_all', 'client.view_assigned', 'client.edit_assigned', 'client.assign', 'client.win', 'client.request_close', 'client.phone_all', 'client.phone_assigned', 'viewing.view_all', 'viewing.view_assigned', 'viewing.write_assigned', 'viewing.delete', 'staff.view', 'account.revoke_effective', 'log.view'],
  sales: ['unit.view_assigned', 'unit.create', 'unit.edit_workflow', 'unit.media_write', 'owner_contact.reveal', 'client.view_assigned', 'client.edit_assigned', 'client.phone_assigned', 'viewing.view_assigned', 'viewing.write_assigned', 'viewing.delete', 'client.request_close', 'staff.view', 'account.revoke_effective'],
  unit_owner: ['unit.view_own', 'unit.create', 'unit.edit_content', 'unit.media_write', 'account.revoke_effective'],
  customer: ['account.revoke_effective'],
};

export async function loadCaps(sb, role) {
  if (!role) return new Set();
  try {
    const { data, error } = await sb.from('role_capabilities').select('capability').eq('role', role);
    if (error) throw error;
    if (!data || !data.length) throw new Error('empty');
    return new Set(data.map((r) => r.capability));
  } catch (_) {
    return new Set(FALLBACK[role] || []);
  }
}

export const FALLBACK_MATRIX = FALLBACK;
