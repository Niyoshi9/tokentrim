import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import type { Express } from "express";
import rateLimit from "express-rate-limit";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import type { WorkloadResult } from "@tokentrim/shared";
import { ID_RE, loadReport } from "./reports.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(here, "../../client/dist");
const indexPath = path.join(distDir, "index.html");

const usd = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency", currency: "USD", maximumFractionDigits: Math.abs(n) < 100 ? 2 : 0,
  });
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function readFont(file: string): Buffer {
  const candidates = [
    path.resolve(here, "../../node_modules/@fontsource/inter/files", file),
    path.resolve(here, "../node_modules/@fontsource/inter/files", file),
  ];
  for (const p of candidates) if (fs.existsSync(p)) return fs.readFileSync(p);
  throw new Error(`font not found: ${file}`);
}

let fontCache:
  | { name: string; data: Buffer; weight: 400 | 700; style: "normal" }[]
  | undefined;
function fonts() {
  fontCache ??= [
    { name: "Inter", data: readFont("inter-latin-400-normal.woff"), weight: 400, style: "normal" },
    { name: "Inter", data: readFont("inter-latin-700-normal.woff"), weight: 700, style: "normal" },
  ];
  return fontCache;
}

const box = (style: Record<string, unknown>, children: unknown) => ({
  type: "div",
  props: { style: { display: "flex", ...style }, children },
});

async function renderOg(result: WorkloadResult, host: string): Promise<Buffer> {
  const efficient = result.verdict === "efficient";
  const big = efficient ? "Already efficient" : usd(result.annualSavings);
  const sub = efficient
    ? "This LLM setup is already close to the cheapest option"
    : "potential annual savings on LLM API costs";

  const tree = box(
    {
      width: 1200, height: 630, flexDirection: "column", justifyContent: "space-between",
      padding: 64, background: "#0f766e", color: "#ffffff", fontFamily: "Inter",
    },
    [
      box({ fontSize: 36, fontWeight: 700 }, "TokenTrim"),
      box({ flexDirection: "column" }, [
        box({ fontSize: efficient ? 96 : 150, fontWeight: 700, lineHeight: 1.05 }, big),
        box({ fontSize: 40, marginTop: 16, color: "#d1fae5" }, sub),
      ]),
      box(
        { fontSize: 30, color: "#d1fae5" },
        `${usd(result.currentMonthly)}/mo now, ${usd(result.optimisedMonthly)}/mo optimised. Calculate yours free at ${host}`,
      ),
    ],
  );

  const svg = await satori(tree as never, { width: 1200, height: 630, fonts: fonts() });
  return Buffer.from(new Resvg(svg).render().asPng());
}

const pngCache = new Map<string, Buffer>();

export function registerShare(app: Express): void {
  const ogLimit = rateLimit({
    windowMs: 60_000, limit: 60, standardHeaders: true, legacyHeaders: false,
  });

  app.get("/og/:file", ogLimit, async (req, res) => {
    const id = String(req.params.file).replace(/\.png$/, "");
    if (!ID_RE.test(id)) return res.status(404).end();
    try {
      let png = pngCache.get(id);
      if (!png) {
        const report = await loadReport(id);
        if (!report) return res.status(404).end();
        png = await renderOg(report.result, req.get("host") ?? "tokentrim");
        if (pngCache.size > 200) pngCache.clear();
        pngCache.set(id, png);
      }
      return res.type("png").set("Cache-Control", "public, max-age=86400").send(png);
    } catch (err) {
      console.error("og render failed:", err);
      return res.status(500).end();
    }
  });

  // Share page: inject preview tags, because link crawlers don't run JavaScript.
  app.get("/r/:id", async (req, res) => {
    if (!fs.existsSync(indexPath)) {
      return res.status(404).send("Build the client first: npm run build -w client");
    }
    let html = fs.readFileSync(indexPath, "utf8");
    const id = String(req.params.id);
    const report = await loadReport(id);
    if (report) {
      const base = process.env.PUBLIC_BASE_URL ?? `${req.protocol}://${req.get("host")}`;
      const r = report.result;
      const title =
        r.verdict === "efficient"
          ? "My LLM setup is already efficient | TokenTrim"
          : `I could save ${usd(r.annualSavings)} a year on LLM costs | TokenTrim`;
      const desc = `${usd(r.currentMonthly)}/month now, ${usd(r.optimisedMonthly)}/month optimised. Check your own LLM API bill for free.`;
      const tags = [
        `<title>${esc(title)}</title>`,
        `<meta name="description" content="${esc(desc)}">`,
        `<meta property="og:type" content="website">`,
        `<meta property="og:title" content="${esc(title)}">`,
        `<meta property="og:description" content="${esc(desc)}">`,
        `<meta property="og:url" content="${esc(`${base}/r/${id}`)}">`,
        `<meta property="og:image" content="${esc(`${base}/og/${id}.png`)}">`,
        `<meta property="og:image:width" content="1200">`,
        `<meta property="og:image:height" content="630">`,
        `<meta name="twitter:card" content="summary_large_image">`,
        `<meta name="twitter:title" content="${esc(title)}">`,
        `<meta name="twitter:description" content="${esc(desc)}">`,
        `<meta name="twitter:image" content="${esc(`${base}/og/${id}.png`)}">`,
      ].join("\n    ");
      html = html.replace(/<title>[\s\S]*?<\/title>/, "").replace("</head>", `    ${tags}\n  </head>`);
    }
    return res.type("html").send(html);
  });

  // Serve the built client (production) with a single-page-app fallback.
  if (fs.existsSync(distDir)) app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api") || req.path.startsWith("/og")) {
      return next();
    }
    if (!fs.existsSync(indexPath)) return next();
    return res.sendFile(indexPath);
  });
}