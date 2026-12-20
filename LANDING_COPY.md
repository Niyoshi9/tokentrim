# Landing Copy

## Hero

**Headline (8 words):** See how much you overpay for LLM APIs

**Subheadline (23 words):** Describe your workload in plain English. Get a sourced cost breakdown, cheaper models that fit your quality bar, and a shareable report. Free.

**Primary CTA:** Check my LLM bill

**Secondary line under the button:** No login. Your email is only asked for after you see your results.

## How it works

1. **Describe it.** Type what you run, or fill in a short form.
2. **Review it.** Check the numbers we extracted. Anything we guessed is marked.
3. **See the savings.** Current spend, optimised spend, and which levers produce the difference.

## Social proof (MOCKED: placeholder quotes, not real customers)

> "I thought we needed a frontier model for ticket tagging. We didn't." — *Mocked quote, Head of Engineering at a Series A startup*

> "The caching line alone paid for the afternoon I spent on this." — *Mocked quote, Founding engineer*

*These quotes are mocked for the design and will be replaced with real ones after launch.*

## FAQ

**Is my data stored?**
Reports are stored: the models, volumes and savings you calculated, under a random link. If you create a share link, anyone with the link can see those numbers, but never your email or company. If you enter your email, it is stored separately and used to send you the report. The text you type in the plain-English box is not saved by TokenTrim, but it is sent to Google's Gemini API on its free tier, and Google may use free-tier content to improve its products. Do not paste confidential information. The form works without it.

**How accurate is this?**
Prices come from each provider's official pricing page, checked on 2026-12-18, and every price is listed with its link. The estimate is only as good as your inputs, and it rests on assumptions we state: a 90% cache hit rate, a share of requests that a small model can handle, and a flat 20% Meterline discount. Quality tiers are partly judgment, so test a cheaper model on your own prompts before switching. It does not include taxes, volume deals you already have, or rate limits.

**Why would I trust a tool made by a company that sells capacity?**
The calculator is deterministic code, not AI, and lists its sources and order of calculation. If your setup is already efficient, it says so and does not invent savings. Meterline is only suggested when the savings are large.

**What do the five savings levers mean?**
Model downgrade (a cheaper model that meets your quality bar), routing (easy requests to a small model), prompt caching (cheaper repeated prefixes), batch pricing (a discount for work that can wait 24 hours), and committed capacity (Meterline's 20% off). They are applied in that order, each on the result of the previous one, so nothing is counted twice.

**Is it really free?**
Yes. There is no login and no card. We ask for your email only after you have seen your results, and only to send the report or to tell you when prices change for your stack.