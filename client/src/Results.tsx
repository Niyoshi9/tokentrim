import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { modelById } from "@tokentrim/shared";
import type { LeverName, WorkloadLine, WorkloadResult } from "@tokentrim/shared";

// Meterline is fictional, so this is a placeholder contact link. Replace it with a real booking URL.
const BOOKING_URL = "mailto:sales@meterline.example?subject=LLM%20cost%20review";

const LEVER_LABELS: Record<LeverName, string> = {
  downgrade: "Model downgrade",
  routing: "Routing",
  caching: "Prompt caching",
  batch: "Batch pricing",
  committed: "Committed capacity (20%)",
};

const usd = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: Math.abs(n) < 100 ? 2 : 0,
  });

const nameOf = (id: string) => modelById(id)?.name ?? id;

interface Props {
  result: WorkloadResult;
  lines: WorkloadLine[];
  onBack: () => void;
  backLabel?: string;
}

export function Results({ result, lines, onBack, backLabel }: Props) {
  const levers = (Object.keys(LEVER_LABELS) as LeverName[]).map((k) => ({
    key: k,
    name: LEVER_LABELS[k],
    savings: Math.round(result.leverTotals[k] * 100) / 100,
  }));

  return (
    <div>
      <div className="headline">
        <div className="big">
          <div className="label">Current monthly spend</div>
          <div className="num">{usd(result.currentMonthly)}</div>
        </div>
        <div className="big">
          <div className="label">Optimised monthly spend</div>
          <div className="num">{usd(result.optimisedMonthly)}</div>
        </div>
        <div className="big savings">
          <div className="label">Potential annual savings</div>
          <div className="num">{usd(result.annualSavings)}</div>
        </div>
      </div>

      {result.verdict === "meterline" && (
        <div className="banner" role="note">
          <strong>Savings this large are worth a conversation.</strong> Meterline sells
          committed-use capacity and routing for exactly this kind of workload, and can help you
          capture more of these savings.
          <div className="row">
            <a href={BOOKING_URL}>
              <button type="button">Talk to Meterline</button>
            </a>
          </div>
        </div>
      )}
      {result.verdict === "efficient" && (
        <div className="banner honest" role="note">
          <strong>Your setup is already efficient.</strong> We found under $50 a month in
          savings, so we won&apos;t invent more. Leave your email below and we&apos;ll tell you
          when prices drop for your stack.
        </div>
      )}

      <section className="card">
        <h2>Where the savings come from</h2>
        <div
          role="img"
          aria-label="Bar chart of monthly savings per lever"
          style={{ width: "100%", height: 260 }}
        >
          <ResponsiveContainer>
            <BarChart data={levers}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={(v) => usd(Number(v))} width={80} />
              <Tooltip formatter={(v) => usd(Number(v))} />
              <Bar dataKey="savings" fill="#0f766e" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <ul>
          {levers.map((l) => (
            <li key={l.key}>
              {l.name}: {usd(l.savings)} per month
            </li>
          ))}
        </ul>
        <p className="muted">
          Levers are applied in order (downgrade, routing, caching, batch, committed), each on
          the result of the previous one, so nothing is counted twice.
        </p>
      </section>

      {result.lines.map((r, i) => {
        const input = lines.find((l) => l.id === r.lineId);
        return (
          <section className="card" key={r.lineId}>
            <h2>
              Line {i + 1}: {input ? nameOf(input.modelId) : ""}
            </h2>
            <p>
              {usd(r.currentMonthly)} → <strong>{usd(r.optimisedMonthly)}</strong> per month.
              Recommended: <strong>{nameOf(r.recommendedModelId)}</strong>
              {r.routedToModelId &&
                ` (${Math.round(r.routedShare * 100)}% routed to ${nameOf(r.routedToModelId)})`}
              .
            </p>
            <p className="muted">{r.reason}</p>
            <table>
              <caption className="muted" style={{ textAlign: "left" }}>
                Top options that meet your quality bar
              </caption>
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Monthly cost</th>
                  <th>Quality tier</th>
                  <th>Trade-off</th>
                </tr>
              </thead>
              <tbody>
                {r.topOptions.map((o) => (
                  <tr key={o.modelId}>
                    <td>{nameOf(o.modelId)}</td>
                    <td>{usd(o.monthlyCost)}</td>
                    <td>Tier {o.tier}</td>
                    <td>
                      {o.tier === 1
                        ? "Top quality, highest price"
                        : o.tier === 2
                          ? "Strong, cheaper"
                          : "Cheapest, lower ceiling"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      })}

      <div className="row">
        <button type="button" className="secondary" onClick={onBack}>
          {backLabel ?? "← Edit workload"}
        </button>
      </div>
    </div>
  );
}