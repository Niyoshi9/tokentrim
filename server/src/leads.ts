import type { Express } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { db } from "./db.js";
import { ID_RE } from "./reports.js";

const fail = (message: string) => ({ ok: false as const, message });

const LeadSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(120).optional(),
  spendBand: z.enum(["<1k", "1k-10k", "10k-50k", "50k+"]).optional(),
  reportId: z.string().regex(ID_RE),
  website: z.string().max(0).optional(), // honeypot: real users leave this empty
});

async function sendReportEmail(to: string, reportId: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const base = process.env.PUBLIC_BASE_URL ?? "http://localhost:3001";
  const link = `${base}/r/${reportId}`;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? "TokenTrim <onboarding@resend.dev>",
        to: [to],
        subject: "Your TokenTrim LLM cost report",
        html: `<p>Here is your saved report:</p><p><a href="${link}">${link}</a></p><p>The page shows your models, volumes and savings. Your email isn't on it.</p>`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) console.error("resend error:", r.status, await r.text());
    return r.ok;
  } catch (err) {
    console.error("resend failed:", err);
    return false;
  }
}

export function registerLeads(app: Express): void {
  const limit = rateLimit({
    windowMs: 10 * 60_000, limit: 5, standardHeaders: true, legacyHeaders: false,
    message: fail("Too many sign-ups from this address. Please try again later."),
  });

  app.post("/api/leads", limit, async (req, res) => {
    if (!db) return res.status(503).json(fail("Sign-up isn't set up yet."));
    const parsed = LeadSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json(fail("Please enter a valid email."));
    const { email, company, role, spendBand, reportId } = parsed.data;

    const { error } = await db.from("leads").insert({
      email,
      company: company || null,
      role: role || null,
      spend_band: spendBand ?? null,
      report_id: reportId,
    });
    if (error) {
      console.error("lead insert failed:", error.code, error.message, error.hint);
      return res.status(500).json(fail("Couldn't save your details. Please try again."));
    }
    const emailed = await sendReportEmail(email, reportId);
    return res.json({ ok: true, emailed });
  });
}