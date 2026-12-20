import { useEffect, useMemo, useState } from "react";
import { analyzeWorkload, MODELS } from "@tokentrim/shared";
import type { WorkloadLine } from "@tokentrim/shared";
import { WorkloadForm } from "./WorkloadForm";
import { Results } from "./Results";
import { IntakeBox } from "./IntakeBox";
import { SharePanel } from "./SharePanel";
import { LeadForm } from "./LeadForm";
import { SharedReport } from "./SharedReport";
import { loadLines, saveLines } from "./storage";

function Calculator() {
  const [lines, setLines] = useState<WorkloadLine[]>(loadLines);
  const [inferred, setInferred] = useState<Record<string, string[]>>({});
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
        <>
          <Results result={result} lines={lines} onBack={() => setShowResults(false)} />
          <SharePanel lines={lines} />
          <LeadForm lines={lines} verdict={result.verdict} />
        </>
      ) : (
        <>
          <IntakeBox onFilled={(l, inf) => { setLines(l); setInferred(inf); }} />
          <WorkloadForm
            lines={lines}
            onChange={setLines}
            onSubmit={() => setShowResults(true)}
            inferred={inferred}
          />
        </>
      )}
    </main>
  );
}

const sharedId = /^\/r\/([A-Za-z0-9_-]{6,16})\/?$/.exec(window.location.pathname)?.[1];

export default function App() {
  return sharedId ? <SharedReport id={sharedId} /> : <Calculator />;
}