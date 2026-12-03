# Referral Sidekick

Referral AI for the trades — ask for referrals over SMS/web, capture leads, reward customers, pay tech spiffs, and run a CRM + leaderboard.

Inspired by [ReferPro](https://www.referpro.com/). Demo org: **Reynolds HVAC**.

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind
- Auth.js (credentials) with owner / tech / customer roles
- In-memory seeded store by default; Postgres when `DATABASE_URL` is set
- Twilio SMS (live or simulated)
- Stripe Connect payouts (live or simulated)

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo logins (password `demo1234`)

| Role     | Email                     |
|----------|---------------------------|
| Owner    | owner@reynoldshvac.com   |
| Tech     | carlos@reynoldshvac.com   |
| Customer | sara@example.com         |

Public referral form: [/r/sara-refer](http://localhost:3000/r/sara-refer)

## Vercel deploy

1. Import this GitHub repo in Vercel.
2. Set env vars from `.env.example` (`AUTH_SECRET`, `AUTH_URL` at minimum).
3. Optional: Neon/Postgres `DATABASE_URL`, Twilio, Stripe.
4. Deploy.

Twilio inbound webhook: `https://YOUR_DOMAIN/api/sms/webhook`

## Scripts

- `npm run dev` — local development
- `npm run build` — production build
- `npm run start` — start production server
- `npm run lint` — ESLint
