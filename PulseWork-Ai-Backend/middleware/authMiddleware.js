import { AuthenticationError, verifyAccessToken } from "../services/verifyAccessToken.js";
import { securityLog } from "../services/securityLog.js";
import { stripQuery } from "../services/logSanitizer.js";

export default async function authenticate(req, res, next) {
  const authorization = req.get("authorization");
  const bearer = authorization && /^Bearer\s+(\S+)$/i.exec(authorization);
  const token = authorization ? bearer?.[1] : req.cookies?.token;
  if (!token) {
    securityLog("auth.token.rejected", {
      reason: authorization ? "invalid" : "missing",
      ip: req.ip,
      requestId: req.id,
      path: stripQuery(req.originalUrl || req.url),
    }, req.app.locals.services?.logger);
    return res.status(401).json({ message: "Authentication required" });
  }
  try {
    const { user, tokenHash, expiresAt } = await verifyAccessToken(token, { models: req.app.locals.models });
    req.user = user;
    req.auth = { tokenHash, expiresAt };
    return next();
  } catch (error) {
    if (error instanceof AuthenticationError) {
      securityLog("auth.token.rejected", {
        reason: error.reason || "invalid",
        ip: req.ip,
        requestId: req.id,
        path: stripQuery(req.originalUrl || req.url),
      }, req.app.locals.services?.logger);
      return res.status(401).json({ message: error.message });
    }
    return next(error);
  }
}
