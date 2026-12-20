# Unit economics

Meterline is fictional, so every number below is my assumption, chosen to be easy to defend and easy to change.

## What a converted customer is worth

- A typical converted customer routes **$4,000 a month** of LLM spend through Meterline: **$48,000 a year** in revenue.
- Gross margin is **10%**. Meterline resells API capacity bought at a deeper discount than the 20% it passes on, so the margin is thin. That is **$400 a month, $4,800 a year**.
- Expected life is **24 months** (about 70% annual retention). Lifetime gross profit (LTV) is **$9,600**.
- At a healthy 3:1 LTV to CAC, the most Meterline should pay to win one customer is **$3,200**.

## The funnel

| Step | Assumed rate |
|---|---|
| Visitor finishes a report | 30% |
| Report shows over $1,000 a month in savings | 15% |
| High-savings report books a call | 12% |
| Call becomes a paying customer | 20% |

Per 1,000 visitors: 300 reports, 45 high-savings reports, 5.4 calls, **1.08 customers** (1,000 x 0.30 x 0.15 x 0.12 x 0.20).

## Customer acquisition cost by channel

No cash budget, so cost is my time at $50 an hour.

| Channel | Effort | Visitors | Customers at 1.08 per 1,000 | CAC |
|---|---|---|---|---|
| Show HN and Product Hunt launches | 30 h = $1,500 | 4,000 | 4.3 | about $350 |
| Community answers (Reddit, X, Discord) | 40 h = $2,000 | 3,000 | 3.2 | about $620 |
| Content with linked reports | 40 h = $2,000 | 6,000 | 6.5 | about $310 |
| Gateway-prefilled reports (Meterline only) | assumed | warm leads | assumed 3x better conversion | about $150 (assumption) |

All channels are far below the $3,200 ceiling. The honest risk is not CAC but whether the funnel rates hold.

## Conversion needed to be profitable

Profit needs CAC below $3,200. With 1.08 customers per 1,000 visitors, Meterline can spend up to about **$3.46 per visitor** ($3,200 x 1.08 / 1,000). Even if the last two rates halve (call rate 6%, close rate 10%), the customer yield falls to 0.27 per 1,000 visitors and the affordable spend per visitor to about $0.86, which is still above the cost of organic channels.

## What must be true for $1M ARR in 18 months

ARR here is revenue: $1,000,000 / $48,000 = **21 customers**.

- At 1.08 customers per 1,000 visitors, that needs about **19,400 visitors** in 18 months, roughly 1,080 a month or 36 a day.
- It also needs a gateway and sales process that can serve those customers, and each customer to hold about $4,000 a month.

Sensitivity:

| If this is worse | Visitors needed |
|---|---|
| Only 5% of reports show over $1,000 a month (audience with small bills) | about 58,000 |
| Close rate is 10% instead of 20% | about 39,000 |
| Average customer spends $2,000 a month (42 customers needed) | about 39,000 |

The assumption most likely to be wrong is the 15% share of high-savings reports. A tool aimed at hobbyists would see far less, so the whole plan depends on reaching teams that already spend thousands a month. My customer conversations should tell me whether those teams exist in the communities I plan to use.