import { useEffect, useMemo, useState } from "react";
import { analyzeWorkload, MODELS } from "@tokentrim/shared";
import type { WorkloadLine } from "@tokentrim/shared";
import { WorkloadForm } from "./WorkloadForm";
import { Results } from "./Results";
import { loadLines, saveLines } from "./storage";

export default function App() {
  const [lines, setLines] = useState<WorkloadLine[]>(loadLines);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => saveLines(lines), [lines]);

  const result = useMemo(
    () => (showResults ? analyzeWorkload(lines, MODELS) : null),
    [showResults, lines],
  );

  return (
    <main>
      <h1>TokenTrim</h1>
      <p className="sub">See how much you could save on your LLM API bill.</p>
      {result ? (
        <Results result={result} lines={lines} onBack={() => setShowResults(false)} />
      ) : (
        <WorkloadForm lines={lines} onChange={setLines} onSubmit={() => setShowResults(true)} />
      )}
    </main>
  );
}