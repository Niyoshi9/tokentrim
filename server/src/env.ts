import { config } from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const result = config({ path: path.resolve(here, "../.env") });
console.log(
  result.error
    ? "env: could not read server/.env"
    : "env: loaded server/.env, GEMINI_API_KEY present: " + Boolean(process.env.GEMINI_API_KEY),
);