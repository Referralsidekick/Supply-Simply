# Env vars and vendor gate

Last updated: 2026-12-03 (Phase 0)

Copy [`.env.example`](../.env.example) to `.env.local` locally. Put production/preview secrets in **Vercel project env** and (if CI needs them later) **GitHub Actions secrets**. Never commit real values.

**Ask John before enabling any paid service or provisioning live keys.**

## Env contract

| Variable | Purpose | Phase 0 needed? |
|----------|---------|-----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase API URL | For local/prod app once schema starts; blank OK in Phase 0 scaffold |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser Supabase key | Same |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase key | Same — never expose to client |
| `NEXT_PUBLIC_TENANT_HOST_ROOT` | Tenant host root (`getsupplysimply.com`) | Default in `.env.example` |
| `MAPBOX_TOKEN` | Geocode / miles / maps | No — Lebanon demo stub until approved |
| `TWILIO_ACCOUNT_SID` | SMS/voice carrier | No — demo phone / outbox first |
| `TWILIO_AUTH_TOKEN` | Twilio auth | No |
| `TWILIO_MESSAGING_SERVICE_SID` | Messaging service | No |
| `RESEND_API_KEY` | Transactional email | No — log-to-outbox first |
| `SENTRY_DSN` | Error reporting | Optional free tier; stub is safe when blank |
| `VAPI_API_KEY` | Voice AI (later) | No — env shape only |
| `VAPI_ASSISTANT_ID` | Vapi assistant id | No |
| `VAPI_WEBHOOK_SECRET` | Verify Vapi webhooks | No |

Supabase project ref: `yeluxyakdayrrpzyryti` (keys stay in Vercel / password manager, not git).

## Vendor gate

| Service | Needed for spine demo? | Needed for live pitch with real SMS/voice? | Notes |
|---------|------------------------|--------------------------------------------|-------|
| Supabase | Yes (free tier OK) | Yes | Project exists; schema is Phase 1 |
| Vercel | Yes (preview) | Pro before custom wildcards / prod tenants | Team `referral-sidekick`; John imports repo |
| Mapbox | No (stub) | Yes for real address/miles | Fixed Lebanon geocode until approved |
| Twilio SMS | No (demo phone) | Yes | Outbox is the only send path |
| Resend | No | Nice for email receipts | Outbox first |
| Vapi | No | Yes for live AI answering | Never prices materials; calls our API or SMS calculator link |
| Sentry | Free tier OK | Yes | Stub no-ops without `SENTRY_DSN` |

## When to turn things on

1. **Now (Phase 0):** scaffold + CI; John adds Supabase keys to Vercel after import; no paid Mapbox/Twilio/Vapi.
2. **Spine demo:** keep vendors stubbed; prove calculator → dispatch → driver → demo phone texts.
3. **After John approves spend:** Mapbox for real miles; Twilio number + missed-call text-back; Resend if email receipts matter.
4. **AI voice v1:** Vapi assistant on the Twilio number — greet, hours, SMS link, callback, transfer. Still ask first.

## Manual ops checklist (John)

1. Import `Referralsidekick/Supply-Simply` into Vercel team `referral-sidekick` (do not merge this for John — he links the project).
2. From Supabase project `yeluxyakdayrrpzyryti`, copy URL + anon + service role into Vercel env (Preview + Production as appropriate).
3. Optionally mirror the same secrets into GitHub Actions when CI needs live Supabase (not required for Phase 0 lint/unit/e2e smoke).
4. Leave Mapbox / Twilio / Resend / Vapi blank until a spend gate is approved.
5. Approve merges to `main` himself.
