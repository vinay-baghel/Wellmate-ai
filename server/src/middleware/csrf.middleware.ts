
import { doubleCsrf } from "csrf-csrf";
import "dotenv/config";
const isProduction = process.env.NODE_ENV === "production";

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
    return req.cookies?.token || req.ip || "unknown";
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
