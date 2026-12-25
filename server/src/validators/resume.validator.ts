import { z } from "zod";

export const analyzeResumeSchema = z.object({
  targetRole: z.string().trim().min(2).max(100),
});