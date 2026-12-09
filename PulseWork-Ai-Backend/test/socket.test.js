import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { io as createClient } from "socket.io-client";
import { createApp } from "../app.js";
import { connectDB } from "../config/dbConfig.js";
import { getConfig } from "../config/envConfig.js";
import User from "../model/User.js";
import Employee from "../model/Employee.js";
import Notification from "../model/Notification.js";
import RevokedToken from "../model/RevokedToken.js";
import { createRealtime } from "../services/realtime.js";
import { notifyAssignment } from "../services/notifications.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-only-socket-secret-long-enough-123456";
process.env.BCRYPT_COST = "10";

let mongo;
let app;
let httpServer;
let realtime;
let baseUrl;
const openSockets = new Set();

function trackSocket(socket) {
  openSockets.add(socket);
  socket.on("disconnect", () => openSockets.delete(socket));
  return socket;
}

function connectSocket(token, { query } = {}) {
  return new Promise((resolve, reject) => {
    const socket = trackSocket(createClient(baseUrl, {
      auth: token === undefined ? undefined : { token },
      query,
      transports: ["websocket"],
      reconnection: false,
      forceNew: true,
    }));
    const timer = setTimeout(() => {
      socket.disconnect();
      reject(new Error("Timed out waiting for socket connection"));
    }, 5000);
    socket.once("connect", () => {
      clearTimeout(timer);
      resolve(socket);
    });
    socket.once("connect_error", (error) => {
      clearTimeout(timer);
      socket.disconnect();
      reject(error);
    });
  });
}

function waitForEvent(socket, event, timeoutMs = 5000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timed out waiting for ${event}`)), timeoutMs);
    socket.once(event, (payload) => {
      clearTimeout(timer);
      resolve(payload);
    });
  });
}

async function registerUser(details = {}) {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Socket User",
      email: `socket-${randomUUID()}@example.test`,
      password: "A-safe-password-42",
      ...details,
    })
    .expect(201);
  return response.body;
}

async function createAdminSession() {
  const email = `admin-${randomUUID()}@example.test`;
  const password = "A-safe-password-42";
  const { user } = await registerUser({ name: "Admin User", email, password });
  await User.findByIdAndUpdate(user.id, { role: "admin" });
  const loginRes = await request(app).post("/api/auth/login").send({ email, password }).expect(200);
  return loginRes.body;
}

before(async () => {
  mongo = await MongoMemoryServer.create({ instance: { dbName: "pulsework_workforce_socket_test" } });
  await connectDB(mongo.getUri("pulsework_workforce_socket_test"));
  await Promise.all([RevokedToken.init(), Notification.init()]);
  app = createApp();
  httpServer = createServer(app);
  realtime = createRealtime(httpServer, {
    models: app.locals.models,
    corsOrigins: ["http://localhost:5173"],
  });
  app.locals.services.realtime = realtime;
  await new Promise((resolve) => httpServer.listen(0, "127.0.0.1", resolve));
  const { port } = httpServer.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  for (const socket of openSockets) socket.disconnect();
  openSockets.clear();
  await realtime.close();
  if (httpServer.listening) {
    await new Promise((resolve) => httpServer.close(resolve));
  }
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await mongo.stop();
});

test("socket connection rejects missing, query-string, bad, revoked, and disabled-user tokens", async () => {
  const { token, user } = await registerUser();

  await assert.rejects(() => connectSocket(undefined), { message: "Authentication required" });
  await assert.rejects(() => connectSocket(undefined, { query: { token } }), { message: "Authentication required" });
  await assert.rejects(() => connectSocket("not-a-valid-jwt"), { message: "Authentication required" });

  await request(app)
    .post("/api/auth/logout")
    .set("Authorization", `Bearer ${token}`)
    .expect(200);
  await assert.rejects(() => connectSocket(token), { message: "Authentication required" });

  const fresh = await registerUser();
  await User.findByIdAndUpdate(fresh.user.id, { status: "disabled" });
  await assert.rejects(() => connectSocket(fresh.token), { message: "Authentication required" });
  assert.ok(user.id);
});

test("valid token connects and delivers assignment notifications and task updates without leaking to other users", async () => {
  const admin = await createAdminSession();
  const assignee = await registerUser({ name: "Assignee User" });
  const bystander = await registerUser({ name: "Bystander User" });

  const employeeRes = await request(app)
    .post("/api/employees")
    .set("Authorization", `Bearer ${admin.token}`)
    .send({
      name: "Assignee Profile",
      email: assignee.user.email,
      department: "Engineering",
      title: "Developer",
      user: assignee.user.id,
      active: true,
    })
    .expect(201);
  const employeeId = employeeRes.body.employee._id;

  const [adminSocket, assigneeSocket, bystanderSocket] = await Promise.all([
    connectSocket(admin.token),
    connectSocket(assignee.token),
    connectSocket(bystander.token),
  ]);

  let bystanderEvents = 0;
  bystanderSocket.on("notification:new", () => { bystanderEvents += 1; });
  bystanderSocket.on("task:created", () => { bystanderEvents += 1; });
  bystanderSocket.on("task:updated", () => { bystanderEvents += 1; });
  bystanderSocket.on("task:deleted", () => { bystanderEvents += 1; });

  let adminCreatedCount = 0;
  adminSocket.on("task:created", () => { adminCreatedCount += 1; });

  const notifPromise = waitForEvent(assigneeSocket, "notification:new");
  const createdPromise = waitForEvent(assigneeSocket, "task:created");

  const createRes = await request(app)
    .post("/api/tasks")
    .set("Authorization", `Bearer ${admin.token}`)
    .send({
      title: "Socket task assignment",
      description: "Verify real-time notification and task creation events.",
      dueDate: "2026-12-30",
      priority: "High",
      status: "Pending",
      assignedEmployee: employeeId,
    })
    .expect(201);
  const createdTask = createRes.body.task;

  const [notification, taskPayload] = await Promise.all([notifPromise, createdPromise]);
  assert.equal(notification.type, "assignment");
  assert.equal(notification.user, assignee.user.id);
  assert.equal(notification.task, createdTask._id);
  assert.equal(notification.message, createdTask.title);
  assert.equal(notification.readAt, null);
  assert.equal(Object.hasOwn(notification, "passwordHash"), false);
  assert.deepEqual(taskPayload, createdTask);
  assert.equal(adminCreatedCount, 1);

  // Duplicate notification with the same eventKey must not re-emit.
  let extraNotifs = 0;
  assigneeSocket.on("notification:new", () => { extraNotifs += 1; });
  await notifyAssignment(app.locals.models, {
    _id: createdTask._id,
    title: createdTask.title,
    createdBy: admin.user.id,
    assignedEmployee: employeeId,
  }, realtime);
  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.equal(extraNotifs, 0);

  // Task update and deletion deliver to assignee and admin, never bystander.
  const updatedPromise = waitForEvent(assigneeSocket, "task:updated");
  const updateRes = await request(app)
    .patch(`/api/tasks/${createdTask._id}`)
    .set("Authorization", `Bearer ${admin.token}`)
    .send({ priority: "Low" })
    .expect(200);
  const updatedPayload = await updatedPromise;
  assert.deepEqual(updatedPayload, updateRes.body.task);

  const deletedPromise = waitForEvent(assigneeSocket, "task:deleted");
  await request(app)
    .delete(`/api/tasks/${createdTask._id}`)
    .set("Authorization", `Bearer ${admin.token}`)
    .expect(200);
  const deletedPayload = await deletedPromise;
  assert.deepEqual(deletedPayload, { id: createdTask._id });

  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.equal(bystanderEvents, 0);

  adminSocket.disconnect();
  assigneeSocket.disconnect();
  bystanderSocket.disconnect();
});

test("logout disconnects sockets using the revoked token while keeping other sessions connected", async () => {
  const email = `multi-${randomUUID()}@example.test`;
  const password = "A-safe-password-42";
  const first = await registerUser({ email, password });
  const second = await request(app).post("/api/auth/login").send({ email, password }).expect(200);

  const firstSocket = await connectSocket(first.token);
  const secondSocket = await connectSocket(second.body.token);

  const disconnected = waitForEvent(firstSocket, "disconnect");
  await request(app)
    .post("/api/auth/logout")
    .set("Authorization", `Bearer ${first.token}`)
    .expect(200);
  await disconnected;

  assert.equal(firstSocket.connected, false);
  assert.equal(secondSocket.connected, true);
  secondSocket.disconnect();
});

test("token expiry emits auth:expired and disconnects the socket", async () => {
  const { user } = await registerUser();
  const shortToken = jwt.sign(
    { role: user.role },
    getConfig().jwtSecret,
    { algorithm: "HS256", subject: user.id, jwtid: randomUUID(), expiresIn: "1s" },
  );

  const socket = await connectSocket(shortToken);
  const expiredPromise = waitForEvent(socket, "auth:expired");
  const disconnectedPromise = waitForEvent(socket, "disconnect");
  await Promise.all([expiredPromise, disconnectedPromise]);
  assert.equal(socket.connected, false);
});

test("admin disabling or changing a user's role disconnects active sockets for that user", async () => {
  const admin = await createAdminSession();
  const target = await registerUser({ name: "Managed User" });

  const targetSocket = await connectSocket(target.token);
  const roleDisconnected = waitForEvent(targetSocket, "disconnect");
  await request(app)
    .patch(`/api/admin/users/${target.user.id}/role`)
    .set("Authorization", `Bearer ${admin.token}`)
    .send({ role: "admin" })
    .expect(200);
  await roleDisconnected;
  assert.equal(targetSocket.connected, false);

  const reconnectedSocket = await connectSocket(target.token);
  const disableDisconnected = waitForEvent(reconnectedSocket, "disconnect");
  await request(app)
    .patch(`/api/admin/users/${target.user.id}/status`)
    .set("Authorization", `Bearer ${admin.token}`)
    .send({ status: "disabled" })
    .expect(200);
  await disableDisconnected;
  assert.equal(reconnectedSocket.connected, false);
});
