# Metrics

TokenTrim is a lead-generation tool that most people will use a few times a year, when a bill surprises them or they plan a new feature. Daily active users would reward the wrong behaviour and say little about the business, so the metrics follow the lead, not the session.

## North Star: qualified leads per month

A **qualified lead** is an email captured on a report that shows at least $1,000 a month in savings. It measures the one outcome Meterline pays for: a reachable person at a team with a bill large enough to matter. It can be counted today with a join between the `leads` and `reports` tables.

## Three input metrics

1. **Report completion rate:** visitors who reach a results page, divided by unique visitors. It shows whether the landing page and the plain-English box get people to an answer. Target: 35% or more.
2. **Share loop coefficient:** new visitors who arrive through a shared report link, per completed report. It shows whether the growth loop works. Target: 0.3 or more.
3. **Lead capture rate on high-savings reports:** leads divided by reports above $1,000 a month in savings. It shows whether the results page and the Meterline call-to-action convert. Target: 12% or more.

A fourth number is watched as a guardrail and not a goal: the **AI intake failure rate**, because the intake is the front door.

## What I would instrument first

Today the database stores reports and leads, but there are no behaviour events. I would add one `events` table (no personal data, no free text) and log these, in this order:

1. `report_calculated` with the savings band and the verdict
2. `share_created`, and `shared_page_viewed` with the referrer
3. `cta_calculate_own_clicked` on shared pages
4. `lead_submitted` and `meterline_cta_clicked`
5. `intake_started`, `intake_succeeded` and `intake_failed` (with the reason: limit, timeout, invalid)

That is enough to compute all three input metrics and the guardrail, and it fits in an afternoon.

## What number would make me change direction

Decisions are made after the first 500 completed reports:

- **Under 5% of reports show over $1,000 a month in savings:** the audience is wrong, not the product. Move distribution from hobbyist communities toward teams already spending $5,000 a month or more.
- **Lead capture under 3% on high-savings reports:** the offer after the result is weak. Test a different call-to-action and a clearer promise before changing the tool.
- **Share loop coefficient under 0.1:** the report is not worth sharing. Redesign the shared page and the preview image.
- **AI intake failure rate over 20%:** change the prompt or the provider, and make the manual form more prominent.
- **Calls booked under 1 per 10 qualified leads after 60 days:** the problem is the sales step, so test the call offer before spending more on traffic.