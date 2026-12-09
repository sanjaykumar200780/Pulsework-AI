import { createServer } from "node:http";
import mongoose from "mongoose";
import app from "./app.js";
import { connectDB } from "./config/dbConfig.js";
import { validateEnvironment } from "./config/envConfig.js";
import logger from "./config/logger.js";
import { generateDeadlineNotifications } from "./services/notifications.js";
import { seedBootstrapData } from "./services/bootstrap.js";
import { createRealtime } from "./services/realtime.js";

function listen(server, port) {
  return new Promise((resolve, reject) => {
    const onError = (error) => reject(error);
    server.once("error", onError);
    server.listen(port, () => {
      server.off("error", onError);
      logger.info("API listening", { port });
      resolve();
    });
  });
}

async function start() {
  const config = validateEnvironment();
  await connectDB(config.mongodbUri, {}, logger);
  await app.locals.models.RevokedToken.init();
  const seedResult = await seedBootstrapData(app.locals.models, config);
  if (seedResult.admin === "created") logger.info("Bootstrap administrator account created");
  if (seedResult.admin === "promoted") logger.info("Configured account promoted to administrator");
  if (seedResult.admin === "disabled") logger.warn("Configured administrator account is disabled and was not promoted");
  if (seedResult.admin === "not_configured") logger.info("Admin bootstrap skipped");
  if (seedResult.sampleEmployee === "created") logger.info("Sample employee profile created");
  const server = createServer(app);
  const realtime = createRealtime(server, {
    models: app.locals.models,
    corsOrigins: config.corsOrigins,
    logger,
  });
  app.locals.services.realtime = realtime;
  await listen(server, config.port);

  const processDeadlineNotifications = async () => {
    try {
      const summary = await generateDeadlineNotifications(app.locals.models, new Date(), app.locals.services.realtime);
      if (summary.upcoming || summary.overdue) {
        logger.info("Deadline notifications processed", { upcoming: summary.upcoming, overdue: summary.overdue });
      }
    } catch (error) {
      logger.error("Deadline notification job failed", { name: error.name, message: error.message });
    }
  };
  void processDeadlineNotifications();
  const notificationTimer = setInterval(processDeadlineNotifications, 60 * 60 * 1000);
  notificationTimer.unref();

  const shutdown = () => {
    logger.info("Server shutting down");
    clearInterval(notificationTimer);
    realtime.close().finally(() => {
      if (server.listening) {
        server.close(async () => {
          await mongoose.disconnect();
        });
      } else {
        void mongoose.disconnect();
      }
    });
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

start().catch(async (error) => {
  if (error.code === "EADDRINUSE") {
    logger.error("Backend startup failed: port is already in use", {
      port: error.port || Number(process.env.PORT) || 5000,
    });
  } else {
    logger.error("Backend startup failed", {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });
  }
  try {
    await mongoose.disconnect();
  } catch (disconnectError) {
    logger.error("Failed to disconnect MongoDB after startup failure", {
      name: disconnectError.name,
      message: disconnectError.message,
    });
  }
  process.exitCode = 1;
});
