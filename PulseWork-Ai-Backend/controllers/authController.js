import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { getConfig } from "../config/envConfig.js";
import { cookieOptions } from "../middleware/csrfProtect.js";
import RevokedToken from "../model/RevokedToken.js";
import { securityLog } from "../services/securityLog.js";

const userView = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
});

const tokenOptions = () => ({
  ...cookieOptions(),
  httpOnly: true,
  maxAge: 15 * 60 * 1000,
});

function issueToken(user) {
  const { jwtSecret } = getConfig();
  return jwt.sign(
    { role: user.role },
    jwtSecret,
    { algorithm: "HS256", subject: String(user._id), jwtid: randomUUID(), expiresIn: "15m" },
  );
}

export async function register(req, res) {
  const { User } = req.app.locals.models;
  const logger = req.app.locals.services?.logger;
  const { name, email, password } = req.validated.body;
  const exists = await User.exists({ email });
  if (exists) {
    securityLog("auth.register.conflict", { email, ip: req.ip, requestId: req.id }, logger);
    return res.status(409).json({ message: "Unable to register with the provided details" });
  }
  const passwordHash = await bcrypt.hash(password, getConfig().bcryptCost);
  const user = await User.create({ name, email, passwordHash, role: "user", status: "active" });
  const token = issueToken(user);
  securityLog("auth.register.success", { userId: user._id, ip: req.ip, requestId: req.id }, logger);
  return res.status(201).json({ token, user: userView(user) });
}

export async function login(req, res) {
  const { User } = req.app.locals.models;
  const logger = req.app.locals.services?.logger;
  const { email, password } = req.validated.body;
  const user = await User.findOne({ email }).select("+passwordHash");
  const matches = user && user.status === "active"
    ? await bcrypt.compare(password, user.passwordHash)
    : false;
  if (!matches) {
    securityLog("auth.login.failed", { email, ip: req.ip, requestId: req.id }, logger);
    return res.status(401).json({ message: "Invalid email or password" });
  }
  const token = issueToken(user);
  securityLog("auth.login.success", { userId: user._id, ip: req.ip, requestId: req.id }, logger);
  return res.json({ token, user: userView(user) });
}

export function getCurrentUser(req, res) {
  return res.json({ user: userView(req.user) });
}

export async function logout(req, res) {
  const RevokedTokenModel = req.app.locals.models?.RevokedToken || RevokedToken;
  try {
    await RevokedTokenModel.updateOne(
      { tokenHash: req.auth.tokenHash },
      { $setOnInsert: { expiresAt: req.auth.expiresAt } },
      { upsert: true },
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
  }
  res.clearCookie("token", tokenOptions());
  res.clearCookie("csrfToken", { ...cookieOptions(), httpOnly: false });
  req.app.locals.services?.realtime?.disconnectUser(String(req.user._id), "logout", req.auth.tokenHash);
  securityLog("auth.logout", { userId: req.user._id, ip: req.ip, requestId: req.id }, req.app.locals.services?.logger);
  return res.json({ message: "Signed out" });
}

export function getCsrfToken(req, res) {
  return res.json({ csrfToken: res.locals.csrfToken });
}
