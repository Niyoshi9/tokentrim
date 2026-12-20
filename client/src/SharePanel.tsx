import { useState } from "react";
import type { WorkloadLine } from "@tokentrim/shared";

export function SharePanel({ lines }: { lines: WorkloadLine[] }) {
  const [url, setUrl] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function create() {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      });
      const data = await r.json();
      if (!data.ok) {
        setMsg(data.message ?? "Couldn't create a link.");
        return;
      }
      setUrl(`${window.location.origin}/r/${data.id}`);
    } catch {
      setMsg("Couldn't reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMsg("Link copied.");
    } catch {
      setMsg("Select the link and copy it manually.");
    }
  }

  return (
    <section className="card" aria-label="Share this report">
      <h2>Share this report</h2>
      <p className="muted">
        The public page shows models, volumes and savings. It never includes your email.
      </p>
      {url ? (
        <div className="row">
          <input readOnly value={url} aria-label="Report link" style={{ flex: 1, minWidth: 220 }} />
          <button type="button" onClick={copy}>
            Copy link
          </button>
          <a href={url}>
            <button type="button" className="secondary">
              Open
            </button>
          </a>
        </div>
      ) : (
        <div className="row">
          <button type="button" onClick={create} disabled={busy}>
            {busy ? "Creating..." : "Get a shareable link"}
          </button>
        </div>
      )}
      {msg && (
        <p role="status" className="muted">
          {msg}
        </p>
      )}
    </section>
  );
}