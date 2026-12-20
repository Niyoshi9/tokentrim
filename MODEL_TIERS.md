# Model Tiers

The engine only recommends a model whose tier is at or above what the user needs for their task:

| Tier | Meaning | Allowed for |
|---|---|---|
| 1 | Frontier | "Must stay frontier", "good enough", "cheapest" |
| 2 | Strong mid-tier | "Good enough", "cheapest" |
| 3 | Small and fast | "Cheapest that works" only |

A model with no tier for a task (shown as "—") is never recommended for it.

## How placements were made

1. **Provider documentation:** each provider's own pricing and model pages position models as flagship, mid-tier or small. That gives the base tier.
2. **Public leaderboard:** the Artificial Analysis LLM leaderboard and Intelligence Index are used as a cross-check where I could see a score.
   - Leaderboard: https://artificialanalysis.ai/leaderboards/models
   - Methodology: https://artificialanalysis.ai/methodology/intelligence-benchmarking
   - Index description: https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index
   - Coding and agent tasks: the Coding Agent Index section at https://artificialanalysis.ai/
3. **Judgment:** per-task adjustments and anything the sources did not settle (marked below).

Leaderboard scores change with the reasoning-effort setting and index version, so they were read as a rough ranking and not a precise one. I viewed the leaderboard on 2026-12-20.

## Placements

| Model | Tier | Source |
|---|---|---|
| Claude Fable 5.2 | 1 | Anthropic pricing/models page https://platform.claude.com/docs/en/about-claude/pricing (top-priced model); AA leaderboard lists the Fable 5.x family among the highest scores (https://artificialanalysis.ai/leaderboards/models) |
| GPT-6.3 Astra | 1 | OpenAI pricing page https://developers.openai.com/api/docs/pricing (top-priced model); AA leaderboard lists GPT-6 Astra at the high end (https://artificialanalysis.ai/leaderboards/models) |
| Gemini 4 Carbon | 1 | Google pricing page https://ai.google.dev/gemini-api/docs/pricing (most capable Gemini 4 model). **Judgment:** I did not see its leaderboard score. |
| Claude Sonnet 5.5 | 2 | Anthropic pricing page (mid-priced model). See the discrepancy note below. |
| GPT-6.2 Sol | 2 | OpenAI pricing page (mid-priced model); AA leaderboard lists Sol variants below Astra |
| Gemini 4 Hydrogen | 2 | Google pricing page (mid-priced Gemini 4 model). **Judgment:** no leaderboard score seen. |
| Mistral Large 4 | 2 | Mistral pricing page https://docs.mistral.ai/inference/pricing; model page https://artificialanalysis.ai/models/mistral-large-4. **Judgment:** kept at tier 2 because I have no source placing it at frontier level. |
| DeepSeek V4 Pro | 2 | DeepSeek pricing page https://api-docs.deepseek.com/quick_start/pricing; listed on the AA leaderboard. **Judgment:** conservative; no source seen placing it at frontier level. |
| GPT-OSS 120B (Groq) | 2 | Groq models page https://console.groq.com/docs/models. **Judgment:** open-weight and strong for its price; placed at tier 2 without a leaderboard score. |
| Qwen 3.8 27B (Groq, preview) | 2 | Groq models page. **Judgment:** preview model, tier by size only. |
| Claude Haiku 5.5 | 3 | Anthropic pricing page (smallest model) |
| GPT-6 Luna | 3 | OpenAI pricing page (smallest model); AA lists it among the lowest cost per task |
| Gemini 3.5 Flash-Lite | 3 | Google pricing page (smallest model); AA lists Gemini 3.5 Flash-Lite among the fastest |
| Mistral 5 Flash | 3 | Mistral pricing page (small model) |
| Mistral 5 Nano | 3 | Mistral pricing page (smallest model) |
| DeepSeek V4.1 Flash | 3 | DeepSeek pricing page (small model); AA lists DeepSeek V4.1 Flash among the fastest |
| GPT-OSS 20B (Groq) | 3 | Groq models page (smallest open-weight model) |

## Per-task rules

The base tier applies to all six tasks (chat, classification, summarisation, code, RAG, agentic), with these overrides (set in `shared/src/models.ts`):

- **Haiku 5.5, Mistral 5 Flash:** not recommended for agentic tasks (multi-step reliability is lower for small models).
- **GPT-6 Luna, Gemini 3.5 Flash-Lite, GPT-OSS 20B, Mistral 5 Nano:** not recommended for code or agentic tasks.
- **Mistral 5 Nano:** also not recommended for RAG.

These are **judgment**, based on size class and the Coding Agent Index being dominated by larger models. I did not benchmark any model myself.

## Where I had to use judgment, and known gaps

- **Tier placement is mostly by provider positioning.** For several models (Gemini 4 Carbon and Hydrogen, Mistral Large 4, GPT-OSS, Qwen, the small models) I did not read a leaderboard score. Treat their tiers as informed guesses.
- **The leaderboard does not match tier 1 versus tier 2 perfectly.** In the snapshot I read, Claude Sonnet 5.5 and Claude Opus 5.5 scored at or above Fable 5.1 on the Intelligence Index, and GPT-6 Astra and Fable 5.1 scored similarly. Price is not the same as quality. A stricter version of this file would move Sonnet 5.5 to tier 1 and add Opus 5.5 (which is not in the catalog). I kept provider positioning as the rule because it is simple to explain, but this is the first thing to revisit.
- **Large savings on open-weight models need a caution.** For a chat workload at "good enough", the engine can recommend GPT-OSS 120B for a saving above 90%. The tier 2 placement for it is my judgment. A user should test it on their own prompts before switching.
- **DeepSeek has no mid-tier model.** DeepSeek currently sells two models (V4 Pro and V4.1 Flash), so there is no separate flagship, mid-tier and smallest set. The catalog test allows this.
- **Quality is not cost.** Tiers say nothing about latency, rate limits, data residency or safety features, which can matter more than price.