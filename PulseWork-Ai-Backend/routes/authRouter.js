import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { csrfProtect } from "../middleware/csrfProtect.js";
import authenticate from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import { loginSchema, registerSchema } from "../validators/schemas.js";
import { getCsrfToken, getCurrentUser, login, logout, register } from "../controllers/authController.js";

const authRouter = Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: () => process.env.NODE_ENV === "test" ? 100 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many authentication attempts; try again later" },
});

authRouter.get("/csrf", getCsrfToken);
authRouter.post("/register", authLimiter, csrfProtect, validate(registerSchema), register);
authRouter.post("/login", authLimiter, csrfProtect, validate(loginSchema), login);
authRouter.post("/logout", authenticate, csrfProtect, logout);
authRouter.get("/me", authenticate, getCurrentUser);

export default authRouter;
