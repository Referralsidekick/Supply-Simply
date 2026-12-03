# Supply Simply

All-in-one web product for family-owned landscape material suppliers (mulch, stone, soil, gravel) who run their own delivery trucks.

**Demo seed:** Landscaper's Depot — Lebanon, TN (not a client yet).

## Stack

- **App:** one Next.js App Router + React + TypeScript + Tailwind repo (`/`, `/admin`, `/driver`)
- **DB/Auth:** Supabase (Postgres RLS by `tenant_id`, Auth roles, Storage, Cron later)
- **Host:** Vercel (preview first; Pro only before paying tenant / wildcards)
- **Specialists (rent, don’t rebuild):** Mapbox, Twilio, Resend, Vapi (voice), Sentry
- **Tests:** Vitest + Playwright in GitHub Actions

Own the OS (tenants, pricing, orders, dispatch, driver PWA, message outbox, `demo_mode`). Stub paid vendors until John approves spend.

## demo_mode philosophy

Every tenant has a `demo_mode` flag (seeded on for Landscaper's Depot).

- **On:** SMS/email go to the on-screen demo phone — never a real carrier. Safe for pitch rehearsals and seed data.
- **Off:** outbox worker may hit Twilio/Resend with real credentials.
- Automations are idempotent by `dedupe_key` so double cron runs do not double-send.
- “Reset demo data” (Phase 1+) restores the seed without wiping pricing rules you meant to keep.

Until Phase 1 schema lands, treat demo_mode as the product rule of the road: **no surprise live sends**.

## Ask John before paid services / keys

Do **not** enable or commit credentials for Mapbox, Twilio, Resend, Vapi, Vercel Pro, or any paid add-on without John saying yes.

- Blank contract: [`.env.example`](.env.example)
- Vendor gate table: [`docs/env-and-vendors.md`](docs/env-and-vendors.md)
- Never put real keys in the repo, chat, or screenshots of `.env*`

Supabase project ref (no keys in repo): `yeluxyakdayrrpzyryti`  
Vercel team (John links the repo): `referral-sidekick`

## Scripts

```bash
npm install
npm run dev          # local app
npm run lint
npm test             # Vitest smoke
npm run build && npm start
npm run test:e2e     # Playwright smoke (needs build/start or webServer)
```

## Phase 0 done definition

- [x] One Next.js app with placeholder Home (“Supply Simply” / Landscaper's Depot), `/admin`, `/driver`
- [x] `lib/pricing` and `lib/messaging` (outbox types only)
- [x] `.env.example` with blank future keys + `docs/env-and-vendors.md`
- [x] GitHub Actions: lint + Vitest smoke + minimal Playwright
- [x] Sentry stub safe with no DSN
- [ ] Preview URL after John links Vercel
- [ ] CI green on this branch / first PR

**Not in Phase 0:** schema, real Twilio/Vapi/Mapbox, wildcards, marketing polish.

When Phase 0 is accepted, John can say “start Phase 1 schema” without re-deciding stack.

## License

Private — Referral Sidekick / Supply Simply.
