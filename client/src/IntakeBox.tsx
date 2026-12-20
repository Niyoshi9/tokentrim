import { useState } from "react";
import type { WorkloadLine } from "@tokentrim/shared";

interface Props {
  onFilled: (lines: WorkloadLine[], inferred: Record<string, string[]>) => void;
}

export function IntakeBox({ onFilled }: Props) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function run() {
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await r.json();
      if (!data.ok) {
        setMessage(data.message ?? "AI intake isn't available. Please fill in the form below.");
        return;
      }
      const inferred: Record<string, string[]> = {};
      const lines: WorkloadLine[] = data.lines.map(
        (l: WorkloadLine & { inferred: string[] }) => {
          const { inferred: inf, ...line } = l;
          inferred[line.id] = inf;
          return line;
        },
      );
      onFilled(lines, inferred);
      setMessage("Done. Please review the values below before calculating.");
    } catch {
      setMessage("Couldn't reach the AI service. Please fill in the form below.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card" aria-label="Describe your workload">
      <h2>Describe your workload in plain English</h2>
      <label className="field">
        <span>
          For example: &quot;Support bot on GPT-4-class models, 40k chats a month, plus a nightly
          job tagging 200k tickets.&quot;
        </span>
        <textarea
          rows={4}
          maxLength={1500}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <div className="row">
        <button type="button" onClick={run} disabled={busy || text.trim().length === 0}>
          {busy ? "Reading..." : "Fill the form for me"}
        </button>
      </div>
      {message && (
        <p role="status" className="muted">
          {message}
        </p>
      )}
    </section>
  );
}