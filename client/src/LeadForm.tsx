import { useState } from "react";
import type { WorkloadLine, WorkloadResult } from "@tokentrim/shared";

export function LeadForm({ lines, verdict }: { lines: WorkloadLine[]; verdict: WorkloadResult["verdict"] }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const heading =
    verdict === "efficient" ? "Tell me when prices drop for my stack" : "Email me this report";
  const button = verdict === "efficient" ? "Notify me" : "Save report";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const rep = await (await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      })).json();
      if (!rep.ok) return setMsg(rep.message ?? "Couldn't save the report.");

      const res = await (await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email, company: company || undefined, role: role || undefined,
          spendBand: spendBand || undefined, reportId: rep.id, website,
        }),
      })).json();
      if (!res.ok) return setMsg(res.message ?? "Couldn't save your details.");
      setDone(true);
      setMsg(res.emailed ? "Saved. Check your inbox for the link." : "Saved. We couldn't send the email right now, but your report is stored.");
    } catch {
      setMsg("Couldn't reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) return <section className="card"><p role="status">{msg}</p></section>;

  return (
    <section className="card" aria-label={heading}>
      <h2>{heading}</h2>
      <form onSubmit={submit}>
        <div className="grid">
          <label className="field"><span>Email</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
          <label className="field"><span>Company (optional)</span>
            <input value={company} onChange={(e) => setCompany(e.target.value)} maxLength={120} /></label>
          <label className="field"><span>Role (optional)</span>
            <input value={role} onChange={(e) => setRole(e.target.value)} maxLength={120} /></label>
          <label className="field"><span>Monthly LLM spend (optional)</span>
            <select value={spendBand} onChange={(e) => setSpendBand(e.target.value)}>
              <option value="">Prefer not to say</option>
              <option value="<1k">Under $1k</option>
              <option value="1k-10k">$1k to $10k</option>
              <option value="10k-50k">$10k to $50k</option>
              <option value="50k+">Over $50k</option>
            </select></label>
          <label style={{ position: "absolute", left: "-9999px" }} aria-hidden="true">
            Leave this empty
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>
        <div className="row"><button type="submit" disabled={busy}>{busy ? "Saving..." : button}</button></div>
      </form>
      {msg && <p role="alert" className="muted">{msg}</p>}
    </section>
  );
}