# R-TECH live — the demo's screens on Supabase

`live/` is the demo (`../demo/`) served from the real Supabase project instead of
`data.js`. Same HTML, same CSS, same rendering code. Only the data layer moved.

The demo stays untouched at `/demo/`; this app is a copy that talks to the
database. Screens that changed at all are listed under "Where the screens had
to move" below.

## How the wiring works

| Screen | Reads | Writes |
| --- | --- | --- |
| `units.html`, `unit.html`, `index.html`, `areas.html` … | `/data.js` (server) → `public_properties` | — |
| `request.html` (buyer/tenant) | — | `POST /api/intake` → `search_requests` + `contact_consents` |
| `add.html` (owner) | — | `POST /api/intake` → `owner_requests` + `contact_consents` |
| `unit.html` consent tick | — | `POST /api/consent` → `contact_consents` |
| unit photos | `property_media` → `/api/media` signed URL | — |

- `app/data.js/route.js` answers the demo's `data.js` request with
  `window.RT_UNITS=[...]` built from `public_properties`. The demo's `data.js`
  is deliberately absent from `public/` so the route wins.
- `public/supa.js` is the only new client file. It hooks `RT.store.add` (search
  request), `window.RT_LIVE_OWNER` (owner wizard) and `window.RT_LIVE_CONSENT`
  (fees consent) and posts to the API routes. The receipt's device-side code is
  swapped for the database reference once the insert returns.
- Reads run with the **anon key under RLS**, in the server component/route. No
  service key touches a read that a visitor could do.
- Writes also run as the anonymous visitor: `owner_requests`, `search_requests`
  and `contact_consents` each have an insert policy for `anon`. Nothing here
  bypasses a policy.
- The service key is used for exactly two things: minting signed URLs for the
  private `property-media` bucket, and reading back the reference code of the
  row the visitor just inserted (anon may insert but not select those tables).

## Environment

```
NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable key>
SUPABASE_SERVICE_ROLE_KEY=<secret key>      # server only, never in the client bundle
NEXT_PUBLIC_IMG_BASE=<optional>             # photo base until Storage is used
```

No key is committed and none is baked into the client bundle: `lib/supabase.js`
reads env at runtime (`process.env[name]`, not a static `process.env.X`, which
Next would inline at build time).

Any direct Postgres connection (migrations, psql) must use the transaction
pooler on port 6543; the direct host is IPv6-only.

## Run

```
cd live
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
curl localhost:3000/status
```

`/status` returns which env vars are present, how many units the public view
returned, and a sample. Use it as the smoke test after every deploy.

## Deploy (Vercel)

Root directory `live`, framework Next.js, the three env vars above for
Production and Preview. `demo/` is not part of this deployment.

## What is still local (not in the database)

1. **Photos.** The 471 unit photos live in the repo (`demo/img/u/*.webp`) and are
   referenced by URL. The `property-media` bucket is private and empty, so
   nothing is uploaded yet. Once media rows exist, `lib/properties.js` switches
   that unit to `/api/media?p=…` signed URLs automatically.
2. **Saved units / compare / drafts / owner dashboard.** Still `localStorage`.
   They are per-device and need an authenticated user (`profiles`) before they
   can be rows.
3. **Search request status history.** Written by triggers on insert; the
   visitor-facing status page still reads the device copy.

## Where the screens had to move (schema did not fit)

1. **Owner wizard had no name or phone.** `owner_requests` requires
   `full_name` and `whatsapp_phone` (NOT NULL, E.164). Step 7 of `add.html` now
   asks for both, required, using the form's existing field markup. Everything
   else on that step is unchanged.
2. **No `title`, no `imgs[]`, no `market_data`.** `properties` has
   `unit_type` (text) instead of the demo's Arabic `typeAr`, and photos are rows
   in `property_media`, not an array. The mapping in `lib/properties.js` keeps
   the demo's unit shape so the rendering code is untouched.
3. **No `last_update` label.** The demo's "بيانات السوق · 15 ديسمبر 2026" line
   is still the static label; `published_at` is per unit and not shown.
4. **Private media bucket.** An anonymous visitor cannot create a signed URL,
   so photos go through `/api/media`. No RLS policy was changed for this.
