
import { Request, Response } from "express";
import { PDFParse } from "pdf-parse";

import ResumeModel from "../models/Resume.js";
import { analyzeResume } from "../services/ai.service.js";
import { analyzeResumeSchema } from "../validators/resume.validator.js";

export const analyzeUploadedResume = async (
  req: Request,
  res: Response
): Promise<void> => {
  let parser: PDFParse | null = null;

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

    // Validate PDF signature
    if (req.file.buffer.subarray(0, 5).toString() !== "%PDF-") {
      res.status(400).json({
        success: false,
        message: "Invalid PDF file. Please upload a valid PDF.",
      });
      return;
    }

    // Parse PDF using pdf-parse v2
    parser = new PDFParse({
      data: req.file.buffer,
    });

    const pdfData = await parser.getText();
    const resumeText = pdfData.text.trim();

    if (resumeText.length < 50) {
      res.status(400).json({
        success: false,
        message:
          "Could not extract enough text from this PDF. Please upload a text-based PDF.",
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
  } finally {
    if (parser) {
      await parser.destroy().catch((error) => {
        console.error("PDF parser cleanup error:", error);
      });
    }
  }
};
