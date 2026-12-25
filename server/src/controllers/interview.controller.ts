
import type { Request, Response } from "express";
import mongoose from "mongoose";
import ResumeModel from "../models/Resume.js";
import InterviewModel from "../models/Interview.js";
import {
  generateInterviewSchema,
  evaluateAnswerSchema,
} from "../validators/interview.validator.js";

import {
  generateInterviewQuestions,
  evaluateInterviewAnswer,
} from "../services/ai.service.js";

export const createInterview = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const validation = generateInterviewSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid interview configuration",
        errors: validation.error.flatten(),
      });
      return;
    }

    const userId = res.locals.userId as string;
    const questions = await generateInterviewQuestions(validation.data);

    const interview = await InterviewModel.create({
      user: userId,
      ...validation.data,
      questions: questions.map((item) => item.question),
      answers: [],
    });

    res.status(201).json({
      success: true,
      message: "Interview created successfully",
      interview,
    });
  } catch (error) {
    console.error("Create interview error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create interview",
    });
  }
};

export const submitAnswer = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { interviewId, questionIndex } = req.params;
    const validation = evaluateAnswerSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid answer",
        errors: validation.error.flatten(),
      });
      return;
    }

    if (
      !mongoose.isValidObjectId(interviewId) ||
      !Number.isInteger(Number(questionIndex)) ||
      Number(questionIndex) < 0
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid interview ID or question index",
      });
      return;
    }

    const userId = res.locals.userId as string;

    const interview = await InterviewModel.findOne({
      _id: interviewId,
      user: userId,
    });

    if (!interview) {
      res.status(404).json({
        success: false,
        message: "Interview not found",
      });
      return;
    }

    if (interview.status === "completed") {
      res.status(400).json({
        success: false,
        message: "This interview is already completed",
      });
      return;
    }

    const index = Number(questionIndex);

    if (index >= interview.questions.length) {
      res.status(400).json({
        success: false,
        message: "Invalid question index",
      });
      return;
    }

    const question = interview.questions[index];

    const existingAnswer = interview.answers.find(
      (item) => item.questionIndex === index,
    );

    if (existingAnswer) {
      res.status(409).json({
        success: false,
        message: "This question has already been answered",
      });
      return;
    }

    const evaluation = await evaluateInterviewAnswer(
      question,
      validation.data.answer,
    );

    interview.answers.push({
      questionIndex: index,
      question,
      answer: validation.data.answer,
      score: evaluation.score,
      feedback: evaluation.feedback,
      strengths: evaluation.strengths,
      improvements: evaluation.improvements,
    });

    if (interview.answers.length === interview.totalQuestions) {
      const totalScore = interview.answers.reduce(
        (sum, item) => sum + (item.score ?? 0),
        0,
      );

      interview.overallScore = Math.round(
        totalScore / interview.totalQuestions,
      );

      interview.status = "completed";
    }

    await interview.save();

    res.status(200).json({
      success: true,
      message: "Answer evaluated successfully",
      evaluation,
      completed: interview.status === "completed",
      overallScore: interview.overallScore,
    });
  } catch (error) {
    console.error("Submit answer error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to evaluate answer",
    });
  }
};

export const getInterview = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { interviewId } = req.params;
    const userId = res.locals.userId as string;

    if (!mongoose.isValidObjectId(interviewId)) {
      res.status(400).json({
        success: false,
        message: "Invalid interview ID",
      });
      return;
    }

    const interview = await InterviewModel.findOne({
      _id: interviewId,
      user: userId,
    });

    if (!interview) {
      res.status(404).json({
        success: false,
        message: "Interview not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      interview,
    });
  } catch (error) {
    console.error("Get interview error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch interview",
    });
  }
};

export const getInterviewHistory = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = res.locals.userId as string;

    const interviews = await InterviewModel.find({
      user: userId,
    })
      .select(
        "role experience difficulty topics totalQuestions answers overallScore status createdAt updatedAt",
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    console.error("Get interview history error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch interview history",
    });
  }
};

// Delete a user's own interview
export const deleteInterview = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { interviewId } = req.params;

    if (!mongoose.isValidObjectId(interviewId)) {
      res.status(400).json({
        success: false,
        message: "Invalid interview ID",
      });
      return;
    }

    const userId = res.locals.userId as string;

    const interview = await InterviewModel.findOneAndDelete({
      _id: interviewId,
      user: userId,
    });

    if (!interview) {
      res.status(404).json({
        success: false,
        message: "Interview not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Interview deleted successfully",
    });
  } catch (error) {
    console.error("Delete interview error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete interview",
    });
  }
};
// Performance Analytics
export const getPerformanceAnalytics = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = res.locals.userId as string;

    const interviews = await InterviewModel.find({
      user: userId,
      status: "completed",
    })
      .select(
        "role experience difficulty topics answers overallScore totalQuestions createdAt"
      )
      .sort({ createdAt: 1 })
      .lean();

    const totalCompleted = interviews.length;

    const averageScore =
      totalCompleted > 0
        ? Math.round(
            interviews.reduce(
              (total, interview) => total + interview.overallScore,
              0
            ) / totalCompleted
          )
        : 0;

    const scoreTrend = interviews.map((interview) => ({
      date: interview.createdAt,
      role: interview.role,
      score: interview.overallScore,
    }));

    const strengths = interviews.flatMap((interview) =>
      interview.answers.flatMap((answer) => answer.strengths || [])
    );

    const improvements = interviews.flatMap((interview) =>
      interview.answers.flatMap((answer) => answer.improvements || [])
    );

    const countItems = (items: string[]) => {
      const counts = new Map<string, number>();

      items.forEach((item) => {
        const key = item.trim();
        if (key) {
          counts.set(key, (counts.get(key) || 0) + 1);
        }
      });

      return Array.from(counts, ([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
    };

    res.status(200).json({
      success: true,
      analytics: {
        totalCompleted,
        averageScore,
        scoreTrend,
        topStrengths: countItems(strengths),
        areasToImprove: countItems(improvements),
      },
    });
  } catch (error) {
    console.error("Performance analytics error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch performance analytics",
    });
  }
};
export const getDashboardStats = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = res.locals.userId as string;

    const [
      totalInterviews,
      completedInterviews,
      averageResult,
      recentInterviews,
      latestResume,
    ] = await Promise.all([
      InterviewModel.countDocuments({ user: userId }),

      InterviewModel.countDocuments({
        user: userId,
        status: "completed",
      }),

      InterviewModel.aggregate([
        {
          $match: {
            user: new mongoose.Types.ObjectId(userId),
            status: "completed",
          },
        },
        {
          $group: {
            _id: null,
            averageScore: { $avg: "$overallScore" },
          },
        },
      ]),

      InterviewModel.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("role status overallScore createdAt totalQuestions"),

      ResumeModel.findOne({ user: userId })
        .sort({ createdAt: -1 })
        .select("atsScore targetRole createdAt"),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalInterviews,
        completedInterviews,
        averageScore: Math.round(
          averageResult[0]?.averageScore ?? 0
        ),
        resumeScore: latestResume?.atsScore ?? null,
        recentInterviews,
      },
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
};