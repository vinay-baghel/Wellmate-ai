
import { Request, Response } from "express";
import mongoose from "mongoose";
import InterviewModel from "../models/Interview.js";
import ResumeModel from "../models/Resume.js";

export const getDashboardStats = async (_req: Request, res: Response) => {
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
        .select("role status overallScore createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      ResumeModel.findOne({ user: userId })
        .select("atsScore targetRole createdAt")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalInterviews,
        completedInterviews,
        averageScore: Math.round(averageResult[0]?.averageScore || 0),
        resumeScore: latestResume?.atsScore ?? null,
      },
      recentInterviews,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
};
