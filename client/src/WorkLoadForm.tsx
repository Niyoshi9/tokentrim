import type { ReactNode } from "react";
import { MODELS } from "@tokentrim/shared";
import type { QualityNeed, TaskType, WorkloadLine } from "@tokentrim/shared";
import { newLine } from "./storage";

const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

const QUALITY_LABELS: Record<QualityNeed, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

const providers = [...new Set(MODELS.map((m) => m.provider))];

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

interface Props {
  lines: WorkloadLine[];
  onChange: (lines: WorkloadLine[]) => void;
  onSubmit: () => void;
  inferred?: Record<string, string[]>;
}

export function WorkloadForm({ lines, onChange, onSubmit, inferred }: Props) {
  const update = (id: string, patch: Partial<WorkloadLine>) =>
    onChange(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const num = (v: string) => Math.max(0, Number(v) || 0);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      {lines.map((l, i) => (
        <section className="card" key={l.id} aria-label={`Workload line ${i + 1}`}>
          <h2>Workload line {i + 1}</h2>
          {inferred?.[l.id]?.length ? (
            <p className="banner honest" role="note">
              AI estimated: {inferred[l.id]!.join(", ")}. Please check these values.
            </p>
          ) : null}
          <div className="grid">
            <Field label="Current model">
              <select
                value={l.modelId}
                onChange={(e) => update(l.id, { modelId: e.target.value })}
              >
                {providers.map((p) => (
                  <optgroup key={p} label={p}>
                    {MODELS.filter((m) => m.provider === p).map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </Field>
            <Field label="Requests per month">
              <input
                type="number"
                min={0}
                value={l.requestsPerMonth}
                onChange={(e) => update(l.id, { requestsPerMonth: num(e.target.value) })}
              />
            </Field>
            <Field label="Avg input tokens per request">
              <input
                type="number"
                min={0}
                value={l.inputTokens}
                onChange={(e) => update(l.id, { inputTokens: num(e.target.value) })}
              />
            </Field>
            <Field label="Avg output tokens per request">
              <input
                type="number"
                min={0}
                value={l.outputTokens}
                onChange={(e) => update(l.id, { outputTokens: num(e.target.value) })}
              />
            </Field>
            <Field label="Task type">
              <select
                value={l.task}
                onChange={(e) => update(l.id, { task: e.target.value as TaskType })}
              >
                {(Object.keys(TASK_LABELS) as TaskType[]).map((t) => (
                  <option key={t} value={t}>
                    {TASK_LABELS[t]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Quality requirement">
              <select
                value={l.quality}
                onChange={(e) => update(l.id, { quality: e.target.value as QualityNeed })}
              >
                {(Object.keys(QUALITY_LABELS) as QualityNeed[]).map((q) => (
                  <option key={q} value={q}>
                    {QUALITY_LABELS[q]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Repeated prefix share of input (%)">
              <input
                type="number"
                min={0}
                max={100}
                value={Math.round(l.repeatedPrefixShare * 100)}
                onChange={(e) =>
                  update(l.id, { repeatedPrefixShare: Math.min(100, num(e.target.value)) / 100 })
                }
              />
            </Field>
            <Field label="Requests that can wait 24h (%)">
              <input
                type="number"
                min={0}
                max={100}
                value={Math.round(l.batchableShare * 100)}
                onChange={(e) =>
                  update(l.id, { batchableShare: Math.min(100, num(e.target.value)) / 100 })
                }
              />
            </Field>
          </div>
          {lines.length > 1 && (
            <div className="row">
              <button
                type="button"
                className="secondary"
                onClick={() => onChange(lines.filter((x) => x.id !== l.id))}
              >
                Remove this line
              </button>
            </div>
          )}
        </section>
      ))}
      <div className="row">
        <button type="button" className="secondary" onClick={() => onChange([...lines, newLine()])}>
          + Add another line
        </button>
        <button type="submit">Calculate savings</button>
      </div>
    </form>
  );
}