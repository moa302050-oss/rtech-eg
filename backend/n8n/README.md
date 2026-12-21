# R-TECH — n8n flows (blueprint section 12)

Importable workflow JSON. Nothing here is deployed and no account has been created.

| File | What it does | Blueprint line |
|---|---|---|
| `01-intake-request.json` | secure webhook → server-side field validation → create the request row + consent row → notify the intake team → answer the form with the tracking number | webhook → validation + request record → intake notification + tracking number |
| `03-review-status.json` | staff decision (review / need more / approved / rejected / published / paused) → status update + status history + owner message + audit log | human review and status update → publish approval / completion request / reasoned rejection |
| `04-owner-edit-tasks.json` | owner asks to change price / description / pause / resume / media → becomes an internal task, never an automatic edit | price/description/pause edits become internal tasks |
| `05-error-handler.json` | error trigger → error log + team notice | retry with an error log |

## Message rules baked in
- A receipt is not an approval: the intake reply says so in words, and nothing publishes from flow 01.
- Every status change writes `search_request_status_history` (actor, time, reason) and sends the owner a message that contains no client data.
- Rejection requires a reason; without one the webhook answers 400 and nothing changes.
- `idempotency_key` is unique on `search_requests`, so a repeated submit returns the same reference instead of a second row.
- Price / description / pause requests are queued as internal tasks with `state: queued` in `audit_logs`.

## Environment variables
| Name | Used for |
|---|---|
| `WHATSAPP_API_URL` | WhatsApp Business API base, e.g. `https://graph.facebook.com/v20.0/<phone-number-id>` |
| `INTAKE_TEAM_NUMBER` | the intake team's WhatsApp number |
| `SUPABASE_DB_*` | Postgres credentials on the Supabase project (use the direct connection, not the anon key) |

## Wiring after import
1. Create the Postgres credential once and attach it to every Supabase node.
2. Create one Header Auth credential for the WhatsApp API (bearer token) and attach it to the three `httpRequest` nodes.
3. In flows 01, 03 and 04 set **Settings → Error Workflow** to `05-error-handler`.
4. Turn on **Retry On Fail** (3 tries, 5s) for the Supabase and WhatsApp nodes.
5. Keep the webhook paths (`rtech/requests`, `rtech/review`, `rtech/owner-edit`) as they are, or update the form and the ops screen to match.

## What these flows deliberately do not do
- They do not publish a property. Publishing stays a staff action with the six-item checklist on the ops screen.
- They do not message clients directly; contact still goes through the R-TECH WhatsApp number.
- They do not touch `internal_deals` (service-role only).
