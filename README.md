# DitchWitchAR SaaS

Full-stack SaaS for `ditchwitchar.com` built with Next.js 14 App Router, Clerk, Supabase/Prisma, Stripe, and OpenAI Assistants API.

## Features

- Dark/Light industrial theme with Ditch Witch orange branding (`#F37021`)
- Clerk authentication
- Free tier gating at 5 messages (`users.message_count`)
- Stripe Pro upgrade (unlimited)
- RAG chat via OpenAI Assistants API + File Search
- `log_discrepancy` function tool writes part discrepancy/factory labeling issues to database
- Dashboard with service manual folders and usage bar

## Data Schema

- `users`: `clerk_user_id`, `message_count`, `is_pro`, timestamps
- `discrepancy_logs`: `part_number`, `issue_description`, timestamp

## Local Setup

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
npm run dev
```

## External Configuration

- OpenAI: create assistant, enable file search, attach docs/vector store, set `OPENAI_ASSISTANT_ID`
- Stripe: set recurring `STRIPE_PRICE_ID`; webhook endpoint `/api/stripe/webhook`
- Supabase: use Postgres in `DATABASE_URL`; add `SUPABASE_SERVICE_ROLE_KEY` for middleware usage checks
- Clerk: set publishable/secret keys
