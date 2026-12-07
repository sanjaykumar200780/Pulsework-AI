import { createHash } from "node:crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../model/User.js";
import RevokedToken from "../model/RevokedToken.js";
import { getConfig } from "../config/envConfig.js";

export default async function authenticate(req, res, next) {
  const authorization = req.get("authorization");
  const bearer = authorization && /^Bearer\s+(\S+)$/i.exec(authorization);
  const token = authorization ? bearer?.[1] : req.cookies?.token;
  if (!token) return res.status(401).json({ message: "Authentication required" });
  try {
    const payload = jwt.verify(token, getConfig().jwtSecret, { algorithms: ["HS256"] });
    if (!payload || typeof payload !== "object"
      || typeof payload.sub !== "string"
      || !mongoose.isValidObjectId(payload.sub)
      || !Number.isFinite(payload.exp)) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const tokenHash = createHash("sha256").update(token).digest("hex");
    const RevokedTokenModel = req.app.locals.models?.RevokedToken || RevokedToken;
    if (await RevokedTokenModel.exists({ tokenHash })) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const UserModel = req.app.locals.models?.User || User;
    const user = await UserModel.findById(payload.sub).select("name email role status");
    if (!user || user.status !== "active") {
      return res.status(401).json({ message: "Authentication required" });
    }
    req.user = user;
    req.auth = { tokenHash, expiresAt: new Date(payload.exp * 1000) };
    return next();
  } catch (error) {
    if (["TokenExpiredError", "JsonWebTokenError", "NotBeforeError"].includes(error.name)) {
      return res.status(401).json({ message: "Authentication required" });
    }
    return next(error);
  }
}
