
import { Router } from "express";

import {
  createInterview,
  submitAnswer,
  getInterview,
  getInterviewHistory,
  getPerformanceAnalytics,
  deleteInterview,
  getDashboardStats,
} from "../controllers/interview.controller.js";

import { protect } from "../middleware/auth.middleware.js";

import {
  interviewCreateLimiter,
  answerLimiter,
} from "../middleware/rateLimit.middleware.js";

const router = Router();

// Authentication required for all interview routes
router.use(protect);

// Interview generation
router.post(
  "/create",
  interviewCreateLimiter,
  createInterview
);

// Interview history
router.get("/history", getInterviewHistory);

// Dashboard statistics
router.get("/dashboard", getDashboardStats);

// Delete interview
router.delete("/:interviewId", deleteInterview);

// Submit interview answer
router.post(
  "/:interviewId/answer/:questionIndex",
  answerLimiter,
  submitAnswer
);

// Performance analytics
router.get("/performance", getPerformanceAnalytics);

// Get individual interview
router.get("/:interviewId", getInterview);

export default router;
