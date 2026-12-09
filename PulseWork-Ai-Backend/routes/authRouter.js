import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import authenticate from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import { loginSchema, registerSchema } from "../validators/schemas.js";
import { getCsrfToken, getCurrentUser, login, logout, register } from "../controllers/authController.js";
import { securityLog } from "../services/securityLog.js";
import { stripQuery } from "../services/logSanitizer.js";

const authRouter = Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: () => process.env.NODE_ENV === "test" ? 100 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many authentication attempts; try again later" },
  handler(req, res, _next, options) {
    securityLog("rate_limit.exceeded", {
      ip: req.ip,
      requestId: req.id,
      path: stripQuery(req.originalUrl || req.url),
    }, req.app.locals.services?.logger);
    return res.status(options.statusCode).json(options.message);
  },
});

authRouter.get("/csrf", getCsrfToken);
authRouter.post("/register", authLimiter, validate(registerSchema), register);
authRouter.post("/login", authLimiter, validate(loginSchema), login);
authRouter.post("/logout", authenticate, logout);
authRouter.get("/me", authenticate, getCurrentUser);

export default authRouter;
