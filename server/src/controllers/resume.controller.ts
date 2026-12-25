
import { Request, Response } from "express";
import { createRequire } from "node:module";

import ResumeModel from "../models/Resume.js";
import { analyzeResume } from "../services/ai.service.js";
import { analyzeResumeSchema } from "../validators/resume.validator.js";

const require = createRequire(import.meta.url);

const pdf = require("pdf-parse") as (
  buffer: Buffer
) => Promise<{ text: string }>;

export const analyzeUploadedResume = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validation = analyzeResumeSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid target role",
      });
      return;
    }

    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "Please upload a PDF resume",
      });
      return;
    }

    const pdfData = await pdf(req.file.buffer);
    const resumeText = pdfData.text.trim();

    if (resumeText.length < 50) {
      res.status(400).json({
        success: false,
        message: "Could not extract enough text from this PDF",
      });
      return;
    }

    const analysis = await analyzeResume({
      resumeText,
      targetRole: validation.data.targetRole,
    });

    const userId = res.locals.userId as string;

    const resume = await ResumeModel.create({
      user: userId,
      fileName: req.file.originalname,
      extractedText: resumeText,
      targetRole: validation.data.targetRole,
      ...analysis,
    });

    res.status(201).json({
      success: true,
      message: "Resume analyzed successfully",
      resume,
    });
  } catch (error) {
    console.error("Resume analysis error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to analyze resume",
    });
  }
};
