# ARCHITECTURE
# Architecture

## System diagram

```mermaid
flowchart TB
  subgraph Browser["Browser (React + Vite)"]
    UI["Workload form / AI box / Results"]
    LS[("localStorage<br/>form state")]
    ENG1["Shared cost engine"]
    UI <--> LS
    UI --> ENG1
  end

  subgraph Server["Express server (Render, one service)"]
    INT["POST /api/intake<br/>limits + call cap"]
    REP["POST/GET /api/reports"]
    LEAD["POST /api/leads"]
    SHARE["GET /r/:id<br/>injects OG tags"]
    OG["GET /og/:id.png<br/>Satori + resvg"]
    ENG2["Shared cost engine<br/>(recalculates)"]
    STATIC["Static client build"]
  end

  GEM["Gemini API<br/>(free tier)"]
  DB[("Supabase Postgres<br/>reports, leads")]
  MAIL["Resend"]

  UI -->|text| INT
  INT -->|prompt| GEM
  GEM -->|JSON text| INT
  INT -->|"Zod-validated lines"| UI
  UI -->|workload only| REP
  REP --> ENG2
  REP -->|insert| DB
  UI -->|email + report id| LEAD
  LEAD -->|insert| DB
  LEAD --> MAIL
  SHARE -->|read| DB
  OG -->|read| DB
  SHARE --> STATIC
```

The cost engine and the Zod schemas live in a `shared/` package that both the client and the server import, so the numbers a visitor sees and the numbers stored in a report come from the same code.

## Data flow: from plain English to final report

```mermaid
sequenceDiagram
  participant V as Visitor
  participant C as React client
  participant S as Express server
  participant G as Gemini
  participant D as Supabase
  participant R as Resend

  V->>C: Types a description
  C->>S: POST /api/intake { text }
  S->>S: Length check, per-IP limits, daily call cap
  S->>G: System prompt + text inside <workload> tags
  G-->>S: JSON text
  S->>S: extractJson + Zod schema + model-id check
  alt valid
    S-->>C: lines + inferred fields
  else AI off, failed, timed out or invalid
    S-->>C: clear message, manual form still works
  end
  V->>C: Reviews and edits the fields
  C->>C: analyzeWorkload() (deterministic)
  C-->>V: Results and lever chart
  V->>C: Get a shareable link
  C->>S: POST /api/reports { lines }
  S->>S: Zod validate, recalculate with the same engine
  S->>D: insert report (no email, no company)
  S-->>C: report id
  V->>C: Email me this report
  C->>S: POST /api/leads { email, ..., reportId }
  S->>D: insert lead
  S->>R: send email with /r/id link
```

1. The visitor describes the workload. The server checks the length (1,500 characters), per-IP limits and the daily call cap before any model is called.
2. The model returns JSON text. The server pulls out the JSON, validates it against a Zod schema, and rejects any model id that is not in the catalog.
3. The client shows the extracted lines and marks inferred fields. Nothing is calculated until the visitor has seen and can edit the values.
4. The engine computes the result in the browser instantly. Creating a link sends only the workload; the server recomputes the result so a visitor cannot store made-up savings.
5. `/r/:id` returns the built `index.html` with Open Graph and Twitter tags injected, because link crawlers do not run JavaScript. `/og/:id.png` draws the preview image with the savings figure.
6. A lead is stored in a table separate from the public report, then the report link is emailed.

## Why this stack

| Choice | Reason |
|---|---|
| React + Vite + TypeScript | Fast to build, typed, small bundle; Recharts for the chart |
| Express | One long-running server can serve the API, the built client, share pages and the OG image |
| Shared package | One engine and one set of schemas for client and server |
| Zod | The only trust boundary for LLM output; also validates report input |
| Supabase (Postgres) | Free tier, real SQL; RLS on with no public policies, server uses the secret key |
| Satori + resvg | Draws the OG PNG without a headless browser |
| Resend | Simple HTTPS API (SMTP ports are blocked on free hosting) |
| Render free tier | One service, no card needed, on the brief's accepted list |

I did not pick Next.js because I was faster in Express and React. The trade-off is documented in the README.

## How LLM cost and latency stay bounded

| Control | Value | What happens at the limit |
|---|---|---|
| Max input | 1,500 characters (client and server) | 400 with a clear message |
| Max output | 2,000 tokens per call | Truncated JSON fails validation, so the fallback runs |
| Timeout | 15 seconds | 504 with a message; manual form still works |
| Per-IP rate limit | 5 per minute and 30 per day | 429 with a message |
| Global daily cap | 200 AI calls per server day (`DAILY_LLM_CALLS`) | 503 "daily limit reached"; form still works |
| Model | Gemini free tier | A key on the free tier cannot bill, so spend is $0 |
| Other endpoints | reports 10 per minute, leads 5 per 10 minutes, OG 60 per minute, JSON body 20 KB | 429 or 400 |

Honest limits: the counters live in server memory, so a restart or free-tier spin-down resets them, and per-IP limits depend on the host forwarding the real client IP (`trust proxy` is set). The free-tier key and the call cap together keep the worst case far below $5 a day. If this moved to a paid key, the cap would need to move into the database and count dollars, with a provider-side spend limit as a backstop.

Latency: the engine runs in the browser in milliseconds. The only slow step is the single LLM call (about a few seconds), after which the page does not wait on anything else. OG images are cached in memory per report id.

## What I would change for 10,000 reports a day

10,000 reports a day is about one every 9 seconds on average, with peaks perhaps 10x higher. The current design handles this CPU-wise, but several things are in memory or single-instance:

1. **Move rate limits and the AI cap to Redis or Postgres** so multiple instances share counters and restarts do not reset them. Count dollars if the key becomes paid.
2. **Render OG images when the report is created** and store the PNG in object storage behind a CDN, instead of drawing on request and caching in memory.
3. **Serve the built client from a CDN** and leave the Node servers for API and share pages only.
4. **Run several instances** behind a load balancer; reports are stateless, so this is straightforward once item 1 is done.
5. **Queue email sending** so a Resend outage or a slow response never delays the form, and add retries.
6. **Add indexes and retention**: an index on `leads(report_id)` and `reports(created_at)`, and expire reports nobody opened.
7. **Observability**: an events table (see METRICS.md), error tracking, and alerts on the AI failure rate and the daily cap.
8. **Prices as data**: move model prices into a table with `checked_on`, with a scheduled job that flags pages that changed.