
import { Router } from "express";

import { analyzeUploadedResume } from "../controllers/resume.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import resumeUpload from "../middleware/resumeUpload.middleware.js";
import { resumeLimiter } from "../middleware/rateLimit.middleware.js";

const router = Router();

router.use(protect);

router.post(
  "/analyze",
  resumeLimiter,
  resumeUpload.single("resume"),
  analyzeUploadedResume
);

export default router;
