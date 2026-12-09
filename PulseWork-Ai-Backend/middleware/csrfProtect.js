import { randomBytes, timingSafeEqual } from "node:crypto";
import { securityLog } from "../services/securityLog.js";

export const CSRF_COOKIE = "csrfToken";

export function cookieOptions() {
  return {
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
}

export function setCsrfCookie(res, token = randomBytes(32).toString("base64url")) {
  res.cookie(CSRF_COOKIE, token, { ...cookieOptions(), httpOnly: false });
  return token;
}

export function ensureCsrfCookie(req, res, next) {
  const token = req.cookies?.[CSRF_COOKIE];
  res.locals.csrfToken = token || setCsrfCookie(res);
  next();
}

export function csrfProtect(req, res, next) {
  const cookieToken = req.cookies?.[CSRF_COOKIE];
  const headerToken = req.get("x-csrf-token");
  if (typeof cookieToken !== "string" || typeof headerToken !== "string") {
    securityLog("csrf.missing", {
      userId: req.user?._id,
      ip: req.ip,
      requestId: req.id,
    }, req.app.locals.services?.logger);
    return res.status(403).json({ message: "CSRF token is required" });
  }
  const cookieBuffer = Buffer.from(cookieToken);
  const headerBuffer = Buffer.from(headerToken);
  if (cookieBuffer.length !== headerBuffer.length || !timingSafeEqual(cookieBuffer, headerBuffer)) {
    securityLog("csrf.invalid", {
      userId: req.user?._id,
      ip: req.ip,
      requestId: req.id,
    }, req.app.locals.services?.logger);
    return res.status(403).json({ message: "CSRF token is invalid" });
  }
  return next();
}
