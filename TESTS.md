# TESTS
# Tests

All tests use Vitest and run from the repo root.

```bash
npm test                                   # run everything once
npx vitest run shared/src/engine.test.ts   # run one file
npx vitest                                 # watch mode
```

CI (`.github/workflows/ci.yml`) runs lint, type-check, tests and the client build on every push to `main`.

**Total: 17 tests in 4 files.** Run `npm test` to confirm the count on your checkout.

## `shared/src/engine.test.ts` — cost engine (8 tests)

These use a small fake three-model catalog, so they test the logic and do not break when real prices change.

| Test | What it covers |
|---|---|
| computes current monthly cost from per-token prices | Baseline formula, verified by hand ($25 for the fixture) |
| never downgrades below the required quality tier | "frontier", "good enough" and "cheapest" each pick the right model |
| prices caching with real read/write rates | 90% hit rate blended with the cache-write price on the repeated prefix |
| prices batch only on the share that can wait | Batch discount applies only to the batchable share |
| applies the flat 20% committed discount last | Committed saving equals 20% of the cost after the other levers |
| **does not double-count: lever savings sum to total savings** | The five lever savings add up exactly to current minus optimised |
| gives no caching savings when the recommended model has no cache pricing | No invented savings after a downgrade to a model without caching |
| totals lines and classifies the verdict honestly | Totals, annual = monthly x 12, and the $1,000 / $50 verdict thresholds |

## `shared/src/intake.test.ts` — validating LLM output (5 tests)

| Test | What it covers |
|---|---|
| accepts valid JSON and keeps the inferred field list | Happy path; ids are assigned; `inferred` survives |
| accepts JSON wrapped in code fences | `extractJson` tolerates ```json fences and chatter |
| rejects a hallucinated model id | A model not in the catalog fails the schema |
| rejects out-of-range shares and negative volumes | Shares outside 0-1 and negative request counts fail |
| rejects non-JSON text | Refusals and prose fall back instead of crashing |

## `shared/src/models.test.ts` — model catalog (3 tests)

| Test | What it covers |
|---|---|
| every model has real prices, an https source and a check date | Prices above zero, official https URL, ISO check date |
| has unique ids and at least one tier per model | No duplicate ids; every model is usable for some task |
| covers at least 6 providers; at least 5 have 3+ models | Provider coverage (DeepSeek sells only two current models) |

## `shared/src/index.test.ts` — smoke test (1 test)

| Test | What it covers |
|---|---|
| exports the app name | The shared package loads and exports |

## Not covered by automated tests

- The Express endpoints (`/api/intake`, `/api/reports`, `/api/leads`, `/r/:id`, `/og/:id.png`). I tested them manually with PowerShell requests: valid input, bad input (400), unknown report (404), the rate limit (429) and the AI-off fallback (503).
- The React UI (manual checks: persistence after reload, keyboard navigation, mobile width, fallback message).

These are the first things I would add with more time: supertest tests for the endpoints with a mocked Supabase client, and a Playwright test for the main flow.