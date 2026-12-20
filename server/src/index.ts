import "./env.js";
import express from "express";
import { APP_NAME } from "@tokentrim/shared";
import { registerIntake } from "./intake.js";
import { registerReports } from "./reports.js";
import { registerShare } from "./share.js";
import { registerLeads } from "./leads.js";


const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: APP_NAME });
});

registerIntake(app);
registerReports(app);
registerLeads(app);
registerShare(app); // keep last: it contains the catch-all page fallback

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => console.log(`Server on :${port}`));