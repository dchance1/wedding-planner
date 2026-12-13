import { createHash, randomBytes } from "node:crypto";
import type { CookieOptions } from "express";

// Session will expire after 7 days
export const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

// Cookie name
export const SESSION_COOKIE = "session";

// Generate a cryptographically secure session token
export const generateSessionToken = (): string => {
  return randomBytes(32).toString("hex");
};

// Hash the session token before storing it
export const hashSessionToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};

// Settings applied to the browser cookie
export const sessionCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: SESSION_DURATION,
};
