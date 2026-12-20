
# Pricing Sources

Every price in `shared/src/models.ts`. USD per 1M tokens, standard (non-priority) tier. Each page was read on 2026-12-18 and the dates below are that check date. Prices change often, so re-check before relying on them.

## Anthropic
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens (prompts up to 100K tokens; longer prompts are priced higher and are not modelled) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Prompt caching (5-minute): write $10 / $2.50 / $0.125, read $0.20 / $0.10 / $0.01 per 1M tokens (Fable / Sonnet / Haiku) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Batch: 50% off input and output (modelled as a 0.5 multiplier, stacking with caching) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18

## OpenAI
Short-context rates (up to 272K input tokens). Long-context prices are higher and are not modelled.
- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Cached input: $0.40 / $0.10 / $0.01 per 1M tokens (Astra / Sol / Luna). Automatic caching has no write fee in the model; paid extended-retention cache writes also exist and are not modelled — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Batch: half the standard rates — https://developers.openai.com/api/docs/pricing — checked 2026-12-18

## Google Gemini
- Gemini 4 Carbon: input $4 / output $20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Gemini 4 Hydrogen: input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Context caching: read $0.20 / $0.075 / $0.03 per 1M tokens (Carbon / Hydrogen / Flash-Lite). Not modelled: cache storage fees on some models, and from 2027-01-12 a 1.25x write charge on Gemini 4 models — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Batch: 50% off — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18

## Mistral
- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Mistral 5 Flash: input $0.21 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Mistral 5 Nano: input $0.105 / output $0.30 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Cached input: $0.07 / $0.025 / $0.0125 per 1M tokens (Large 4 / 5 Flash / 5 Nano) — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Batch: modelled as 50% off based on a Mistral page saying "save 50% on batch API requests". **Not confirmed on the current docs page**, whose batch values I could not read — https://docs.mistral.ai/inference/pricing — checked 2026-12-18

## DeepSeek
- DeepSeek V4 Pro: peak-hours input $1.32 / output $3.96 per 1M tokens, cache hit $0.044 — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- DeepSeek V4.1 Flash (`deepseek-flash`): peak-hours input $0.30 / output $1.20 per 1M tokens, cache hit $0.006 — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- Off-peak rates are half of peak; the catalog uses peak (the conservative list price). No batch discount is listed, so none is modelled — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18

## Open-weight models on Groq
Groq has retired its Llama models, so the open-weight family here is GPT-OSS (OpenAI's open-weight models) and Qwen, served on Groq.
- GPT-OSS 120B: input $0.15 / output $0.60 per 1M tokens, cached input $0.075 — https://console.groq.com/docs/models — checked 2026-12-18
- GPT-OSS 20B: input $0.075 / output $0.30 per 1M tokens, cached input $0.037 — https://console.groq.com/docs/models — checked 2026-12-18
- Qwen 3.8 27B (preview): input $0.80 / output $4.00 per 1M tokens, no caching — https://console.groq.com/docs/models — checked 2026-12-18
- **Caveat:** Groq's own pricing page redirected to its homepage when I checked, and the docs copy I could open was stale. These numbers come from several independent price trackers that agreed with each other. Verify them on Groq's current pricing page before relying on them.
- Groq documents that batch and cached-input discounts do not stack. The engine multiplies them, so batch is left out of the Groq entries rather than overstating savings.

## Meterline committed capacity
- Flat 20% off list price, as stated in the assignment brief (an assumption, not a published price).