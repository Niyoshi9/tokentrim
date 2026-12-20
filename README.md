# README
# TokenTrim

TokenTrim is a free web app that shows engineers and founders how much they overspend on LLM APIs. Describe a workload in plain English (or fill in a form) and get a sourced cost breakdown, cheaper models that meet your quality bar, the pricing levers you are missing, and a shareable report. It is built for Meterline (a fictional company) as the Round 1 assignment, and doubles as a lead-generation tool for teams with large LLM bills.

- **Live app:** https://YOUR-SERVICE.onrender.com  <!-- TODO: replace with your Render URL -->
- **Demo video:** https://YOUR-VIDEO-LINK  <!-- TODO: replace with your Loom/YouTube link -->

## Screenshots

<!-- TODO: take these on the live site and save them in docs/screenshots/ -->
![Home with the plain-English box](docs/screenshots/01-home.png)
![Results page with headline numbers and lever chart](docs/screenshots/02-results.png)
![Shared report page and link preview](docs/screenshots/03-share.png)

## How it works

```mermaid
flowchart LR
  A["Describe workload<br/>plain English or form"] --> B["AI intake<br/>Gemini + Zod validation"]
  B --> C["Review and edit<br/>inferred fields are marked"]
  A --> C
  C --> D["Cost engine<br/>deterministic TypeScript"]
  D --> E["Results: spend, savings,<br/>lever chart, top 3 models"]
  E --> F["Shareable link<br/>+ OG preview image"]
  E --> G["Email the report<br/>(lead capture)"]
```

AI is used in exactly one place: turning free text into structured workload lines. All money math is deterministic code, and the app works with the AI switched off.

## Features

- Workload form with 6 providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, open-weight on Groq), saved in the browser across reloads
- Plain-English intake with schema validation, "AI estimated" markers and a manual fallback
- Cost engine with five levers applied in a fixed order: downgrade, routing, caching, batch, committed capacity (20%)
- Results page with headline numbers, per-line breakdown, top-3 options and a lever chart
- Honest verdicts: a Meterline call-to-action above $1,000/month savings, an "already efficient" message under $50
- Lead capture (Supabase) and a report email (Resend)
- Public report URLs with a dynamic Open Graph image; email and company are never exposed

## Quick start

Requirements: Node 20 or newer, a Supabase project, and free API keys for Gemini and Resend.

```bash
git clone https://github.com/Niyoshi9/tokentrim.git
cd tokentrim
npm install
cp .env.example server/.env      # PowerShell: Copy-Item .env.example server\.env
# fill in server/.env (see the table below)
npm run dev:server               # terminal 1: http://localhost:3001
npm run dev:client               # terminal 2: http://localhost:5173
```

Checks and production build:

```bash
npm run lint && npm run typecheck && npm test
npm run build -w client          # builds client/dist
npm run start -w server          # serves the API and the built client on :3001
```

### Database setup (Supabase)

Run this once in the Supabase SQL editor:

```sql
create table reports (
  id text primary key,
  lines jsonb not null,
  result jsonb not null,
  monthly_savings numeric not null,
  annual_savings numeric not null,
  created_at timestamptz not null default now()
);
create table leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company text,
  role text,
  spend_band text,
  report_id text references reports(id),
  created_at timestamptz not null default now()
);
alter table reports enable row level security;
alter table leads enable row level security;
grant usage on schema public to service_role;
grant select, insert, update, delete on public.reports to service_role;
grant select, insert, update, delete on public.leads to service_role;
```

Row-level security stays on with no public policies, so only the server's secret key can read or write.

### Environment variables

All live in `server/.env` (never committed). `.env.example` lists the names.

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Plain-English intake (Gemini free tier). Leave empty to turn AI off. |
| `DAILY_LLM_CALLS` | Hard cap on AI calls per server day (default 200) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase **secret** key, server only |
| `RESEND_API_KEY` | Transactional email |
| `EMAIL_FROM` | Sender, for example `TokenTrim <onboarding@resend.dev>` |
| `PUBLIC_BASE_URL` | Public site address, used in emails and preview tags |

### Deploy (Render, free)

Create a Web Service from the repo with build command `npm ci --include=dev && npm run build -w client`, start command `npm run start -w server`, instance type Free, `NODE_VERSION=22`, and the variables above. One service serves both the API and the built React app.

## Decisions

1. **Express + React (Vite) instead of Next.js.** I know this stack best, and one Express service can serve the API, the built client and the share pages. The cost: I had to build link-preview tags and the OG image myself (server-side tag injection and Satori + resvg), which Next.js gives for free.
2. **Deterministic engine, fixed lever order.** Levers run as downgrade, routing, caching, batch, committed. Each cost is computed from the previous one and each saving is the difference between neighbours, so savings always sum to the total and nothing is double-counted. The cost: the order is a modelling choice, and some real-world interactions (for example Groq's non-stacking discounts) are not modelled.
3. **Gemini free tier for intake, with a call-count cap.** I wanted zero cost for me and no way for visitors to cost me anything. The cost: free-tier prompts may be used by Google, so the FAQ warns users not to paste secrets, and the cap counts calls instead of dollars. The counter lives in memory and resets on restart.
4. **The server recalculates every report.** The browser sends only the workload, never the numbers, and public and private data sit in separate tables. The cost: one extra round trip when creating a link, and the engine must run in both client and server (hence the shared package).
5. **Render free tier plus an uptime pinger.** It costs nothing and serves everything from one process. The cost: cold starts of about a minute if the pinger fails, and Resend's free plan only emails the account owner until a domain is verified.

## Known limitations

- Email only reaches the Resend account owner on the free plan (no verified domain).
- Rate limits and the daily AI cap are held in server memory.
- Tier placements are partly judgment (see `MODEL_TIERS.md`).
- Prices were checked on 2026-12-18 and will drift (see `PRICING_SOURCES.md`).

## Project documents

[ARCHITECTURE](ARCHITECTURE.md) · [BUILD_LOG](BUILD_LOG.md) · [RETRO](RETRO.md) · [TESTS](TESTS.md) · [PRICING_SOURCES](PRICING_SOURCES.md) · [MODEL_TIERS](MODEL_TIERS.md) · [PROMPTS](PROMPTS.md) · [GTM](GTM.md) · [UNIT_ECONOMICS](UNIT_ECONOMICS.md) · [CUSTOMER_CONVERSATIONS](CUSTOMER_CONVERSATIONS.md) · [LANDING_COPY](LANDING_COPY.md) · [METRICS](METRICS.md)