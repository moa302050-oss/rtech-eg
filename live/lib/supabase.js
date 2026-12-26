import { createClient } from '@supabase/supabase-js';

// Dynamic lookup on purpose: Next inlines a static `process.env.X` at build
// time, which would bake a placeholder into the server bundle. Read at runtime.
function readEnv(name) {
  return process.env[name];
}

const URL = readEnv('NEXT_PUBLIC_SUPABASE_URL');
const ANON = readEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY');
const SERVICE = readEnv('SUPABASE_SERVICE_ROLE_KEY');

export function envState() {
  return { url: Boolean(URL), anon: Boolean(ANON), service: Boolean(SERVICE) };
}

// Anonymous visitor client. No session, no cookies: every query runs under RLS
// exactly as an unauthenticated browser would.
export function anon() {
  if (!URL || !ANON) throw new Error('Supabase env missing: NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY');
  return createClient(URL, ANON, { auth: { persistSession: false, autoRefreshToken: false } });
}

// Service role: server only. Used for the private media bucket and to read back
// the reference code of a row the visitor just inserted (anon cannot select it).
export function service() {
  if (!URL || !SERVICE) throw new Error('Supabase env missing: SUPABASE_SERVICE_ROLE_KEY');
  return createClient(URL, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });
}
