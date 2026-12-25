import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";


import resumeRoutes from "./routes/resume.routes.js";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import interviewRoutes from "./routes/interview.routes.js";

import {
  generalLimiter,
  authLimiter,
} from "./middleware/rateLimit.middleware.js";
import {
  generateCsrfToken,
  doubleCsrfProtection,
  ensureCsrfSession,
} from "./middleware/csrf.middleware.js"; 


const app = express();

// Trust Render reverse proxy in production
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// Security Headers
app.use(helmet());

// CORS Configuration
const allowedOrigins = [
  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/$/, ""))
    .filter(Boolean),
];

// Allow localhost during development
if (process.env.NODE_ENV !== "production") {
  allowedOrigins.push(
    "http://localhost:5173",
    "http://localhost:5174"
  );
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-CSRF-Token",
    ],
  })
);

// Global Rate Limiter
app.use("/api", generalLimiter);

// Body Parsers
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
// Initialize stable CSRF session
app.use("/api", ensureCsrfSession);
// Health Check
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to WellMate AI API",
  });
});

// Generate CSRF Token
app.get("/api/csrf-token", (req, res) => {
  const csrfToken = generateCsrfToken(req, res);

  res.status(200).json({
    success: true,
    csrfToken,
  });
});

// CSRF Protection for API requests
app.use("/api", doubleCsrfProtection);

// API Routes
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/resumes", resumeRoutes);

// 404 Handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Server
const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`WellMate AI server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
