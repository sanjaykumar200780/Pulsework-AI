import { createServer } from "node:http";
import mongoose from "mongoose";
import app from "./app.js";
import { connectDB } from "./config/dbConfig.js";
import { validateEnvironment } from "./config/envConfig.js";
import { generateDeadlineNotifications } from "./services/notifications.js";

async function start() {
  const config = validateEnvironment();
  await connectDB(config.mongodbUri);
  await app.locals.models.RevokedToken.init();
  const server = createServer(app);
  server.listen(config.port, () => {
    console.info(`API listening on port ${config.port}`);
  });

  const processDeadlineNotifications = async () => {
    try {
      const summary = await generateDeadlineNotifications(app.locals.models);
      if (summary.upcoming || summary.overdue) {
        console.info(`Deadline notifications processed: ${summary.upcoming} upcoming, ${summary.overdue} overdue`);
      }
    } catch (error) {
      console.error("Deadline notification job failed", { name: error.name });
    }
  };
  void processDeadlineNotifications();
  const notificationTimer = setInterval(processDeadlineNotifications, 60 * 60 * 1000);
  notificationTimer.unref();

  const shutdown = () => {
    clearInterval(notificationTimer);
    server.close(async () => {
      await mongoose.disconnect();
    });
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

start().catch((error) => {
  console.error("Backend startup failed; verify configuration and database availability");
  process.exitCode = 1;
});
