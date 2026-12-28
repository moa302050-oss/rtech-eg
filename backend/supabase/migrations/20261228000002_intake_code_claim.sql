-- ============================================================================
-- R-TECH · the visitor gets his own reference code back
--
-- The intake route inserts as the anonymous visitor (that is the RLS path we
-- want) and then has to read the code the database issued. Anon cannot select
-- the row, and the service key turns out to have no table privileges on this
-- project at all, so the old read-back returned nothing and the owner never saw
-- his tracking code.
--
-- The fix is one narrow function instead of opening the tables to the service
-- key: it answers one question — "the code of the row I just submitted" — and
-- only for a caller who knows both the idempotency key and the phone number on
-- that row, within a day of submitting it, and only a few times an hour.
-- ============================================================================

begin;

create or replace function public.claim_intake_code(
  p_kind text,
  p_idempotency_key text,
  p_phone text
)
returns text
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_code text;
begin
  if p_kind not in ('owner', 'search')
     or coalesce(p_idempotency_key, '') = ''
     or coalesce(p_phone, '') = ''
  then
    return null;
  end if;

  -- the same visitor claims the same code a handful of times; more than that is
  -- someone trying keys
  if not public.consume_rate_limit(
           'claim_code',
           p_kind || '|' || p_idempotency_key || '|' || p_phone,
           10, 3600)
  then
    return null;
  end if;

  if p_kind = 'owner' then
    select r.tracking_code into v_code
      from public.owner_requests r
     where r.idempotency_key = p_idempotency_key
       and r.whatsapp_phone  = p_phone
       and r.created_at > now() - interval '1 day';
  else
    select r.reference_code into v_code
      from public.search_requests r
     where r.idempotency_key = p_idempotency_key
       and r.whatsapp_phone  = p_phone
       and r.created_at > now() - interval '1 day';
  end if;

  return v_code;
end;
$$;

revoke all on function public.claim_intake_code(text, text, text) from public;
grant execute on function public.claim_intake_code(text, text, text) to anon, authenticated;

commit;
