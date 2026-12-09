import { createHash } from "node:crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../model/User.js";
import RevokedToken from "../model/RevokedToken.js";
import { getConfig } from "../config/envConfig.js";

const JWT_ERRORS = new Set(["TokenExpiredError", "JsonWebTokenError", "NotBeforeError"]);

export class AuthenticationError extends Error {
  constructor(message = "Authentication required", reason = "invalid") {
    super(message);
    this.name = "AuthenticationError";
    this.statusCode = 401;
    this.reason = reason;
  }
}

export async function verifyAccessToken(token, { models } = {}) {
  if (!token || typeof token !== "string") {
    throw new AuthenticationError("Authentication required", "missing");
  }

  let payload;
  try {
    payload = jwt.verify(token, getConfig().jwtSecret, { algorithms: ["HS256"] });
  } catch (error) {
    if (error?.name === "TokenExpiredError") {
      throw new AuthenticationError("Authentication required", "expired");
    }
    if (JWT_ERRORS.has(error?.name)) {
      throw new AuthenticationError("Authentication required", "invalid");
    }
    throw error;
  }

  if (
    !payload
    || typeof payload !== "object"
    || typeof payload.sub !== "string"
    || !mongoose.isValidObjectId(payload.sub)
    || !Number.isFinite(payload.exp)
  ) {
    throw new AuthenticationError("Authentication required", "invalid");
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const RevokedTokenModel = models?.RevokedToken || RevokedToken;
  if (await RevokedTokenModel.exists({ tokenHash })) {
    throw new AuthenticationError("Authentication required", "revoked");
  }

  const UserModel = models?.User || User;
  const user = await UserModel.findById(payload.sub).select("name email role status");
  if (!user || user.status !== "active") {
    throw new AuthenticationError("Authentication required", "user_inactive");
  }

  return { user, tokenHash, expiresAt: new Date(payload.exp * 1000) };
}
