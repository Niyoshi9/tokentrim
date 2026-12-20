
# Build Log

## Day 1 — 2026-12-15
**Hours worked:** 2
**Shipped today:** Created the repo and the monorepo folders (client, server, shared). Scaffolded the React + TypeScript client with Vite and got the dev server running on localhost:5173.
**Learned:** PowerShell's `mkdir` takes one name at a time, so several folders need commas. Vite's setup prompts change between versions, so I skipped the experimental options (DevTools, rolldown). npm workspaces need every listed folder to have its own package.json before `npm install` works.
**Stuck on:** "Missing script: dev:client". The root package.json still had the default contents from `npm init`, so my scripts were never added.
**Tomorrow:** Shared package and Express server, then lint, CI and doc stubs.

### Assumptions
- Chose Express + React for familiarity. Share-page meta tags will be injected by Express because link crawlers do not run JavaScript.
- Project name: TokenTrim.
- npm workspaces with a shared package so the client and server can use the same cost engine.

## Day 2 — 2026-12-16
**Hours worked:** 2
**Shipped today:** Shared package with a first test, Express server with `/api/health`, root ESLint config, CI workflow, and stubs for all required docs. First commits pushed to GitHub.
**Learned:** I ran npm commands from the outer folder and got ENOENT, so I now check the prompt path first. With two ESLint configs in a monorepo, typescript-eslint needs `tsconfigRootDir`, and the client's own config is linted separately.
**Stuck on:** The "multiple candidate TSConfigRootDirs" lint error (fixed by setting `tsconfigRootDir` and ignoring `client/**` in the root config). `git push` failed with "Repository not found" because I pasted the placeholder `YOUR_USERNAME` into the remote URL; `git remote set-url` fixed it.
**Tomorrow:** Real cost engine with tests.

## Day 3 — 2026-12-17
**Hours worked:** 5
**Shipped today:** Deterministic cost engine in the shared package: types, five levers applied in a fixed order (downgrade, routing, caching, batch, committed 20%), and 8 tests including one proving lever savings sum to the total.
**Learned:** Each lever's saving is the difference between two consecutive costs, which makes double-counting impossible by construction. The NodeNext module setting requires `.js` extensions in imports even for `.ts` files. I walked the caching test through by hand so I can explain every number.
**Stuck on:** Git errors from running commands in the wrong folder: a stray `.git` in my home directory caused an `index.lock` error and "no configured push destination". I confirmed the project root with `git rev-parse --show-toplevel`.
**Tomorrow:** Real model catalog with sourced prices.

## Day 4 — 2026-12-18
**Hours worked:** 5
**Shipped today:** Model catalog with 17 models across 6 providers, each with an official pricing URL and check date; catalog tests; `PRICING_SOURCES.md`; workload form with localStorage persistence; results page with headline numbers, per-line breakdown, top-3 table and lever chart.
**Learned:** Pricing pages are messier than expected: promotional prices with end dates, long-context price tiers, a cached copy of one page that was months stale, and Groq had retired its Llama models. DeepSeek only sells two current models, so my "3 models per provider" test was wrong, not the data. I changed the test to say what is true and documented it.
**Stuck on:** The catalog test failing with the placeholder data (correctly refusing zero prices). Fixed by filling in real data rather than weakening the test.
**Tomorrow:** Plain-English intake with schema validation and fallback.

## Day 5 — 2026-12-19
**Hours worked:** 
**Shipped today:** Intake schema and validator with 5 tests, `/api/intake` with length limit, per-IP limits, daily call cap and timeout, intake box in the UI with "AI estimated" markers, and the manual-form fallback.
**Learned:** Anthropic's API has no free tier, so I switched the intake to Gemini's free tier and changed the cap from dollars to calls. A key and a URL must match the same provider. `dotenv` needs an explicit path in a workspace, so I added `server/src/env.ts`.
**Stuck on:** "AI intake is switched off", then "AI service had a problem". Causes were the `.env` file not loading and the code still pointing at the wrong provider. I fixed them one at a time using the server logs.
**Tomorrow:** Reports, share URLs, OG image, leads and email.

## Day 6 — 2026-12-20
**Hours worked:** 6
**Shipped today:** Supabase tables for reports and leads, `/api/reports` (server recalculates), shareable `/r/:id` pages with injected Open Graph tags, dynamic OG image with Satori + resvg, lead form with honeypot, Resend email, and the deployment to Render.
**Learned:** Supabase returned `42501 permission denied` even with the secret key until I granted table privileges to `service_role`; logging `error.code` and `error.hint` found it. Windows ignores filename capitalisation but Linux does not: a Vercel build failed with "Cannot find module" until the names matched. Vercel suits static sites, not my long-running Express server, so I used Render.
**Stuck on:** The 42501 error, the filename-capitals build failure, and the Resend free-plan limit (it only emails the account owner).
**Tomorrow:** Customer conversations, remaining docs, screenshots, demo video, submission.