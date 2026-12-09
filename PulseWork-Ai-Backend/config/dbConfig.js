import mongoose from "mongoose";
import { DEFAULT_MONGODB_URI } from "./envConfig.js";
import defaultLogger from "./logger.js";

let disconnectHooked = false;

export function databaseNameFromUri(uri) {
  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error("MONGODB_URI must be a valid MongoDB connection URL");
  }
  const name = decodeURIComponent(parsed.pathname.replace(/^\/+/, ""));
  if (!name) throw new Error("MONGODB_URI must include a database name");
  return name;
}

export async function connectDB(uri = process.env.MONGODB_URI || DEFAULT_MONGODB_URI, options = {}, logger = defaultLogger) {
  databaseNameFromUri(uri);
  if (!disconnectHooked) {
    disconnectHooked = true;
    mongoose.connection.on("disconnected", () => {
      logger.info("MongoDB disconnected");
    });
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000, ...options });
    logger.info("MongoDB connected", { database: mongoose.connection.name });
    return mongoose.connection;
  } catch (error) {
    logger.error("MongoDB connection failed", { name: error.name, message: error.message });
    throw error;
  }
}
