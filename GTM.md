# GTM
# Go-to-market

## The exact target user

**A founding engineer or head of engineering at a seed to Series A SaaS startup (5 to 40 people) that shipped an LLM feature in the last 6 to 12 months and now spends $2,000 to $30,000 a month on LLM APIs.** The person who chose the model and the person who sees the invoice are the same person or one Slack message apart. A secondary user is a technical founder at a 2 to 10 person company who watches the bill personally.

## The moment they need it

The trigger is a bill, not curiosity. The monthly OpenAI or Anthropic invoice jumps 40% or more, an investor or finance lead asks why AI is now the third-largest cost line, or a new customer integration multiplies request volume. They search for: "reduce OpenAI API costs", "GPT vs Claude cost per request", "LLM cost calculator", "prompt caching savings", "is the OpenAI batch API worth it", and "cheaper alternative to GPT-4".

## Where they spend time

- Hacker News (Show HN, and threads about API price changes)
- Reddit: r/LLMDevs, r/OpenAI, r/ClaudeAI, r/LocalLLaMA, r/SaaS
- X: a list of about 50 builders who post about their LLM bills
- Newsletters: Latent Space, TLDR AI, Ben's Bites
- Discord and Slack: LangChain, Latent Space, MLOps Community
- Indie Hackers and Product Hunt for solo founders

## First 100 users in 30 days, no paid budget

- **Week 1 (users 1 to 20):** Message the people I interviewed and 40 more builders from the communities above. For each, offer to run their numbers and send back the report link. Ask each person for one share. Cost: about 10 hours.
- **Week 2 (users 21 to 50):** Post "Show HN: a tool that tells you which cheaper LLM fits your workload" with a real example report. Reply in 10 existing threads about API bills with a pre-filled report link and the key finding in one sentence, not a bare link.
- **Week 3 (users 51 to 80):** Publish two short posts with real numbers, such as "What a support bot costs on a flagship model versus a mid-tier model", each linking to a report. Pitch them to two newsletters.
- **Week 4 (users 81 to 100+):** Launch on Product Hunt. Every shared report page has a "Calculate your own, free" button, so each user who posts a report brings more visitors.

At about 3 to 4 users a day and 1.5 hours a day of effort, this fits one person's time.

## One channel only Meterline could use

Meterline runs a routing gateway, so it holds real traffic data that no free calculator has. Two things follow. First, gateway customers and trial users could run the optimizer **pre-filled from their actual gateway logs** (real token counts, real repeated-prefix share) instead of guesses, which makes the report far more credible and the savings number believable. Second, Meterline can publish an **anonymised "LLM Routing Index"** from aggregate gateway data, for example what share of requests really are easy enough for a small model. That data replaces my assumed routing split and becomes a linkable, citable asset that competitors cannot copy.

## What good week-1 numbers look like

| Metric | Good | Warning |
|---|---|---|
| Visitors | 300 | under 100 |
| Visitors who finish a report | 40% (120) | under 25% |
| Reports with a shared link | 20% (25) | under 8% |
| Emails captured | 15 | under 5 |
| Reports showing over $1,000/month savings | 2 or more | zero |
| Calls requested | 1 | zero |
| AI intake failures | under 10% | over 20% |

If most reports show savings under $50, the audience has bills that are too small, and the plan should move toward teams already spending $5,000 a month or more.