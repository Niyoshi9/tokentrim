import express from "express";
import { APP_NAME } from "@tokentrim/shared";

const app = express();
app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: APP_NAME });
});

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => console.log(`Server on :${port}`));