
import { z } from "zod";

export const generateInterviewSchema = z.object({
  role: z.string().trim().min(2).max(100),
  experience: z.string().trim().min(1).max(50),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  topics: z.array(z.string().trim().min(1).max(50)).min(1).max(10),
  totalQuestions: z.number().int().min(5).max(20),
});

export const evaluateAnswerSchema = z.object({
  answer: z.string().trim().min(2).max(5000),
});