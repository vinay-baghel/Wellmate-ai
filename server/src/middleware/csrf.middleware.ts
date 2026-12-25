
import { randomBytes } from "crypto";
import { doubleCsrf } from "csrf-csrf";
import "dotenv/config";

const isProduction = process.env.NODE_ENV === "production";

const csrfSessionCookieName = isProduction
  ? "__Host-wellmate-csrf-session"
  : "wellmate-csrf-session";

const csrfSessionCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: (isProduction ? "none" : "lax") as "none" | "lax",
  path: "/",
  maxAge: 24 * 60 * 60 * 1000,
};

// Create a stable browser CSRF session identifier
export const ensureCsrfSession = (req: any, res: any, next: any) => {
  const existingSessionId =
    req.cookies?.[csrfSessionCookieName];

  if (
    typeof existingSessionId === "string" &&
    /^[a-f0-9]{64}$/.test(existingSessionId)
  ) {
    return next();
  }

  const sessionId = randomBytes(32).toString("hex");

  res.cookie(
    csrfSessionCookieName,
    sessionId,
    csrfSessionCookieOptions
  );

  req.cookies = {
    ...(req.cookies || {}),
    [csrfSessionCookieName]: sessionId,
  };

  next();
};

export const {
  generateCsrfToken,
  doubleCsrfProtection,
} = doubleCsrf({
  getSecret: () => {
    const secret = process.env.CSRF_SECRET;

    if (!secret || secret.length < 32) {
      throw new Error(
        "CSRF_SECRET must be at least 32 characters"
      );
    }

    return secret;
  },

  getSessionIdentifier: (req) => {
    return req.cookies?.[csrfSessionCookieName] || "";
  },

  cookieName: isProduction
    ? "__Host-csrf-token"
    : "csrf-token",

  cookieOptions: {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
    maxAge: 24 * 60 * 60 * 1000,
  },

  getCsrfTokenFromRequest: (req) =>
    req.headers["x-csrf-token"],
});
