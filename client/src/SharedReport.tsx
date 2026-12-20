import { useEffect, useState } from "react";
import type { WorkloadLine, WorkloadResult } from "@tokentrim/shared";
import { Results } from "./Results";

export function SharedReport({ id }: { id: string }) {
  const [data, setData] = useState<{ lines: WorkloadLine[]; result: WorkloadResult } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/reports/${id}`)
      .then((r) => r.json())
      .then((d) =>
        d.ok ? setData({ lines: d.lines, result: d.result }) : setError("This report wasn't found."),
      )
      .catch(() => setError("Couldn't load this report."));
  }, [id]);

  return (
    <main>
      <h1>TokenTrim</h1>
      <p className="sub">A shared LLM cost report</p>
      {error && <p role="alert">{error}</p>}
      {!data && !error && <p role="status">Loading...</p>}
      {data && (
        <Results
          result={data.result}
          lines={data.lines}
          backLabel="Calculate your own, free"
          onBack={() => {
            window.location.href = "/";
          }}
        />
      )}
    </main>
  );
}