import mongoose from "mongoose";
import { DEFAULT_MONGODB_URI } from "./envConfig.js";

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

export async function connectDB(uri = process.env.MONGODB_URI || DEFAULT_MONGODB_URI) {
  databaseNameFromUri(uri);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.info(`MongoDB connected: ${mongoose.connection.name}`);
  return mongoose.connection;
}
