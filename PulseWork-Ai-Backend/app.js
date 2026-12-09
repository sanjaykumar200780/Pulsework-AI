import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import User from "./model/User.js";
import Employee from "./model/Employee.js";
import Team from "./model/Team.js";
import Task from "./model/Task.js";
import File from "./model/File.js";
import Notification from "./model/Notification.js";
import RevokedToken from "./model/RevokedToken.js";
import { createCorsConfig } from "./config/corsConfig.js";
import { getConfig } from "./config/envConfig.js";
import defaultLogger from "./config/logger.js";
import { isCloudinaryConfigured } from "./config/cloudinaryConfig.js";
import { noRealtime } from "./services/realtime.js";
import requestLogger from "./middleware/requestLogger.js";
import { ensureCsrfCookie, csrfProtect } from "./middleware/csrfProtect.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";
import authRouter from "./routes/authRouter.js";
import adminRouter from "./routes/adminRouter.js";
import employeeRouter from "./routes/employeeRouter.js";
import teamRouter from "./routes/teamRouter.js";
import taskRouter from "./routes/taskRouter.js";
import uploadRouter from "./routes/uploadRouter.js";
import aiRouter from "./routes/aiRouter.js";
import notificationRouter from "./routes/notificationRouter.js";

const defaultModels = { User, Employee, Team, Task, File, Notification, RevokedToken };
const stateChanging = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function createApp({ models = defaultModels, services = {} } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.locals.models = models;
  app.locals.services = { realtime: noRealtime, logger: defaultLogger, ...services };

  app.use(requestLogger);
  app.use(helmet());
  app.use(createCorsConfig(undefined, () => app.locals.services?.logger));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: false, limit: "1mb" }));
  app.use(cookieParser());
  app.use(ensureCsrfCookie);
  app.use((req, res, next) => {
    const legacyCookieRequest = req.cookies?.token && !req.get("authorization");
    const publicAuthRequest = req.path === "/api/auth/login" || req.path === "/api/auth/register";
    if (stateChanging.has(req.method) && legacyCookieRequest && !publicAuthRequest) {
      return csrfProtect(req, res, next);
    }
    return next();
  });

  app.get("/api/health", (req, res) => {
    const config = getConfig();
    res.json({
      status: "ok",
      dependencies: {
        mongodb: models.User?.db?.readyState === 1 ? "connected" : "disconnected",
        cloudinary: services.cloudinaryStorage ? "mocked" : isCloudinaryConfigured() ? "configured" : "not_configured",
        gemini: services.aiProvider ? "mocked" : config.geminiApiKey ? "configured" : "not_configured",
      },
    });
  });
  app.use("/api/auth", authRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api/employees", employeeRouter);
  app.use("/api/teams", teamRouter);
  app.use("/api/tasks", taskRouter);
  app.use("/api/uploads", uploadRouter);
  app.use("/api/ai", aiRouter);
  app.use("/api/notifications", notificationRouter);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

export default createApp();
