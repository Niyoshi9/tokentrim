import crypto from "node:crypto";
import type { Express } from "express";
import rateLimit from "express-rate-limit";
import { analyzeWorkload, MODELS, ReportInputSchema } from "@tokentrim/shared";
import type { WorkloadLine, WorkloadResult } from "@tokentrim/shared";
import { db } from "./db.js";

const fail = (message: string) => ({ ok: false as const, message });
export const ID_RE = /^[A-Za-z0-9_-]{6,16}$/;

export async function loadReport(
  id: string,
): Promise<{ lines: WorkloadLine[]; result: WorkloadResult } | null> {
  if (!db || !ID_RE.test(id)) return null;
  const { data, error } = await db
    .from("reports")
    .select("lines, result")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return { lines: data.lines as WorkloadLine[], result: data.result as WorkloadResult };
}

export function registerReports(app: Express): void {
  const createLimit = rateLimit({
    windowMs: 60_000, limit: 10, standardHeaders: true, legacyHeaders: false,
    message: fail("Too many reports. Please wait a minute."),
  });

  app.post("/api/reports", createLimit, async (req, res) => {
    if (!db) return res.status(503).json(fail("Saving reports isn't set up yet."));
    const parsed = ReportInputSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json(fail("That workload isn't valid."));

    // Recalculate on the server. Never trust numbers sent by the browser.
    const result = analyzeWorkload(parsed.data.lines, MODELS);
    const id = crypto.randomBytes(6).toString("base64url");
    const { error } = await db.from("reports").insert({
      id,
      lines: parsed.data.lines,
      result,
      monthly_savings: result.monthlySavings,
      annual_savings: result.annualSavings,
    });
    if (error) {
      console.error("report insert failed:", error.code, error.message, error.details, error.hint);
      return res.status(500).json(fail("Couldn't save the report. Please try again."));
    }
    return res.json({ ok: true, id });
  });

  app.get("/api/reports/:id", async (req, res) => {
    const report = await loadReport(String(req.params.id));
    if (!report) return res.status(404).json(fail("Report not found."));
    return res.json({ ok: true, ...report });
  });
}