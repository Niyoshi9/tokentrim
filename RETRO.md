# RETRO
# Retro



## 1. The hardest bug I hit, and how I found it

Saving a report failed with only "Couldn't save the report" in the browser. The server was running, the Supabase URL and key were set, and the table existed, so I had no obvious lead.

My first suspect was row-level security: I had turned it on for both tables with no policies, so I assumed the insert was being blocked. I then suspected I had pasted the publishable key instead of the secret one. I checked the key prefix without printing it, and it was the secret key, so that was not it either.

What worked was making the real error visible. The friendly message hid everything, and the server only logged `error.message`. I changed the log to print `error.code`, `error.message`, `error.details` and `error.hint`. The output was `42501 permission denied for table reports`, with a hint to grant INSERT to `service_role`. So the key was fine and RLS was not the problem. The tables had been created through the SQL editor without privileges for the server role, and the secret key only bypasses RLS, not table grants.

The fix was three `grant` statements for `service_role` on both tables. I deliberately did not disable RLS or grant anything to the public roles, because the leads table holds email addresses.

I now keep the friendly message for the user but always log the full error code and hint on the server. I also put the grants in the README's database setup so the next person does not lose an hour to this.

## 2. A decision I reversed during the week

I first designed the AI intake around Anthropic's API, with a hard daily spend cap in dollars, computed from token usage. That matched the brief's "hard daily spend cap on your LLM key" wording and I wrote the endpoint that way.

When I went to get a key I found the API has no free tier and needs prepaid credit. This is an unpaid assignment, so I did not want to pay to let reviewers click a button. I switched the intake to Gemini's free tier.

That forced a second reversal. With a free-tier key there is no dollar spend to cap, so a dollar counter would always read zero. I replaced it with a cap on the number of AI calls per day (200 by default) plus per-IP limits (5 a minute, 30 a day), the 1,500-character input limit, a 15-second timeout, and the manual-form fallback. A free-tier key cannot bill me, so the "no more than $5 a day" requirement holds by construction, and the call cap protects the free quota.

I also had to accept two costs. Free-tier prompts may be used by the provider to improve its products, so the landing page FAQ now warns users not to paste confidential data. And the counters live in server memory, so a restart resets them. I documented both in ARCHITECTURE.md instead of hiding them.

What changed my mind was not a technical insight but a constraint I had not checked early enough. Next time I will check what a provider costs before designing around it.

## 3. How my intake prompt evolved

The first version asked the model for the JSON schema and told it to pick a model id "from the catalog". My first real test was the sentence from the brief: "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."

The output was valid and parsed correctly, with two lines, the right volumes and the nightly job marked batchable. But the second line was assigned `openai-gpt-6-luna`, the cheapest OpenAI model, even though the user never named a model for it. That is a quiet but serious error: starting from the cheapest model means the tool finds almost no savings on the line that is probably the biggest, and it would understate the result while looking correct.

The fix was to add an explicit rule: if the user does not name a model for a workload, use the same model as their other workload and add `modelId` to the `inferred` list so the form shows it as an estimate. I reran the same input and compared the two outputs side by side, which are saved in PROMPTS.md.

Three things in the design came from thinking about failure instead of the happy path. The catalog ids are listed in the prompt and enforced in code, so a made-up model is rejected by the schema. The `inferred` list lets the UI tell users which numbers are guesses. And the user's text is wrapped in `<workload>` tags with an instruction to treat it as data, to reduce prompt injection.

## 4. How I used AI coding tools

I used Claude as a pair programmer for most of the week: scaffolding the monorepo, the cost engine and its tests, the Express endpoints, the React components, the Supabase setup and the deployment steps. It also drafted these documents from what I had actually built, and I edited them. A codebase assembled this way is only useful to me if I can explain it, so I walked through the engine by hand and checked the test arithmetic myself.

There were things I did not trust it with. Prices: I treated model prices as facts that must trace to an official page, spot-checked them against those pages, and recorded the date. The money math: I verified test values by hand rather than accepting that a test passed. Secrets: keys stayed in `.env`, never in chat or commits. Customer interviews: those are mine and not generated.

One time it was wrong and I caught it: the first catalog test demanded at least three models for every provider. When I filled in real data, that test failed for DeepSeek, which only sells two current models. The wrong assumption was in the test, not the data, so I changed the test to say what is true (six providers, at least two models each, five with three or more) and documented the gap in MODEL_TIERS.md instead of inventing a third model. A second correction: an early deployment step assumed Render needed a card, which it did not, and I checked the current free-tier terms.

## 5. Self-rating



- **Discipline:** 9/10 
- **Code quality:** 9/10  
- **Design sense:** 8/10 
- **Problem-solving:**9/10 
- **Product thinking:** 8/10 