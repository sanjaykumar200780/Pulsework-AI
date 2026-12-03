import jwt from "jsonwebtoken";
import User from "../model/User.js";
import { getConfig } from "../config/envConfig.js";

export default async function authenticate(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ message: "Authentication required" });
  try {
    const { sub } = jwt.verify(token, getConfig().jwtSecret, { algorithms: ["HS256"] });
    const UserModel = req.app.locals.models?.User || User;
    const user = await UserModel.findById(sub).select("name email role status");
    if (!user || user.status !== "active") {
      return res.status(401).json({ message: "Authentication required" });
    }
    req.user = user;
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Authentication required" });
    }
    return next(error);
  }
}
