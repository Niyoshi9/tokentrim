import { z } from "zod";
import { IntakeLineSchema } from "./intake.js";

export const ReportInputSchema = z.object({
  lines: z
    .array(IntakeLineSchema.omit({ inferred: true }).extend({ id: z.string().min(1).max(64) }))
    .min(1)
    .max(10),
});