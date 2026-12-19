# OffshoreRecruit – Vercel site

A standalone version of the OffshoreRecruit website (TanStack Start + React + Tailwind) that runs on Vercel with a Postgres database. It no longer depends on Base44.

## What you need
1. A **Vercel** account (Hobby is for non-commercial use; a business site should use Pro).
2. A **Postgres database** (Neon or Supabase free tiers work). Tables are created automatically on first use.
3. **SMTP details** for the mailbox that sends emails (Spacemail: host `mail.spacemail.com`, port 465).
4. Your **NOWPayments** and **JobsPipe** keys.

## Deploy
1. Import this repository in Vercel and set **Root Directory** to `vercel-site`. Build command `npm run build`.
2. Add the environment variables from `.env.example` (Project → Settings → Environment Variables). Never commit real keys.
3. Deploy. Then add the domain `offshorerecruit.org` under Project → Settings → Domains and set the DNS records Vercel shows at Spaceship.
4. In NOWPayments set the IPN callback URL to `https://offshorerecruit.org/api/nowpayments-ipn`.
5. Jobs refresh daily through Vercel Cron (`vercel.json`, calls `/api/jobs/refresh` with `CRON_SECRET`). Call that URL once with `Authorization: Bearer <CRON_SECRET>` to load the first jobs right away.

## Local run
```bash
cp .env.example .env   # fill DATABASE_URL at least
npm install
npm run dev
```

## Notes
- Card payments are switched off (`CARD_PAYMENTS_ENABLED = false` in `src/routes/checkout.jsx`).
- NOWPayments test mode is on while `NOWPAYMENTS_SANDBOX` has a value. Remove it for real payments.
- Images and videos are in `public/media`.
- Orders, applications, messages and jobs are stored in the `records` table (JSON per row). Uploaded CVs go to the `files` table.
- Data from the old Base44 app (hand-loaded Jooble jobs, past orders) is not migrated automatically.
