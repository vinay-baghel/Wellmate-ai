
import rateLimit, { ipKeyGenerator } from "express-rate-limit";

// Common rate limiter
const createRateLimiter = (
  windowMs: number,
  limit: number,
  message: string,
  options: {
    skipSuccessfulRequests?: boolean;
    keyGenerator?: (
      req: any,
      res: any
    ) => string;
  } = {}
) => {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests: options.skipSuccessfulRequests ?? false,
    ...(options.keyGenerator && {
      keyGenerator: options.keyGenerator,
    }),
    message: {
      success: false,
      message,
    },
  });
};

// User-based key generator
const userKeyGenerator = (req: any, res: any): string => {
  const userId = res.locals.userId;

  if (typeof userId === "string" && userId) {
    return `user:${userId}`;
  }

  return `ip:${ipKeyGenerator(req.ip || "unknown")}`;
};

// General API: 500 requests per 15 minutes
export const generalLimiter = createRateLimiter(
  15 * 60 * 1000,
  500,
  "Too many requests. Please try again after 15 minutes.",
  {
    skipSuccessfulRequests: true,
  }
);

// Authentication: 10 failed attempts per 15 minutes
export const authLimiter = createRateLimiter(
  15 * 60 * 1000,
  10,
  "Too many failed authentication attempts. Please try again after 15 minutes.",
  {
    skipSuccessfulRequests: true,
  }
);

// Interview generation: 10 requests per user per 15 minutes
export const interviewCreateLimiter = createRateLimiter(
  15 * 60 * 1000,
  10,
  "Interview generation limit reached. Please try again after 15 minutes.",
  {
    keyGenerator: userKeyGenerator,
  }
);

// Answer submission: 30 requests per user per 15 minutes
export const answerLimiter = createRateLimiter(
  15 * 60 * 1000,
  30,
  "Answer submission limit reached. Please try again after 15 minutes.",
  {
    keyGenerator: userKeyGenerator,
  }
);

// Resume analysis: 5 requests per user per 15 minutes
export const resumeLimiter = createRateLimiter(
  15 * 60 * 1000,
  5,
  "Resume analysis limit reached. Please try again after 15 minutes.",
  {
    keyGenerator: userKeyGenerator,
  }
);
