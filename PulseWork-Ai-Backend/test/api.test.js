import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../app.js";
import { createOriginValidator } from "../config/corsConfig.js";
import { connectDB } from "../config/dbConfig.js";
import User from "../model/User.js";
import Employee from "../model/Employee.js";
import Task from "../model/Task.js";
import Team from "../model/Team.js";
import File from "../model/File.js";
import Notification from "../model/Notification.js";
import RevokedToken from "../model/RevokedToken.js";
import { generateDeadlineNotifications } from "../services/notifications.js";
import { seedBootstrapData } from "../services/bootstrap.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-123456";
process.env.BCRYPT_COST = "10";

let mongo;
let app;
let storage;
let aiProvider;

before(async () => {
  mongo = await MongoMemoryServer.create({ instance: { dbName: "pulsework_workforce_test" } });
  const uri = mongo.getUri("pulsework_workforce_test");
  assert.match(new URL(uri).pathname, /pulsework_workforce_test$/);
  await connectDB(uri);
  await Promise.all([RevokedToken.init(), Team.init()]);
  storage = {
    uploadBuffer: async (buffer, metadata) => ({
      cloudinaryId: `mock/${metadata.filename}`,
      secureUrl: "https://private.example/file",
      resourceType: metadata.mimeType.startsWith("image/") ? "image" : "raw",
      bytes: buffer.length,
    }),
    deleteStoredFile: async () => {},
    fetchStoredFile: async () => new Response(new Uint8Array([1, 2, 3]), { status: 200 }),
  };
  aiProvider = {
    draftTaskDescription: async () => ({ description: "A validated task draft with enough detail." }),
    planProject: async () => ({
      title: "Workspace migration",
      summary: "Move the existing workspace to the new service.",
      tasks: [{
        title: "Prepare migration checklist",
        description: "List every dependency and migration step for the new workspace.",
        status: "Pending",
        priority: "Medium",
      }],
    }),
  };
  app = createApp({
    services: {
      cloudinaryStorage: storage,
      aiProvider,
      pdfParser: async () => ({ text: "Extracted syllabus milestone" }),
    },
  });
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await mongo.stop();
});

async function csrf(agent) {
  const response = await agent.get("/api/auth/csrf").expect(200);
  assert.ok(response.body.csrfToken);
  return response.body.csrfToken;
}

async function register(agent, details = {}) {
  const token = await csrf(agent);
  return {
    request: agent.post("/api/auth/register")
      .set("x-csrf-token", token)
      .send({
        name: "Taylor Example",
        email: `taylor-${Math.random()}@example.test`,
        password: "A-safe-password-42",
        ...details,
      }),
  };
}

async function registerSession(agent, details) {
  const { request: registration } = await register(agent, details);
  const response = await registration.expect(201);
  agent.auth(response.body.token, { type: "bearer" });
  return { user: response.body.user, token: response.body.token };
}

async function registerAndSignIn(agent, details) {
  const { user } = await registerSession(agent, details);
  return user;
}

function makePdf(text) {
  const stream = `BT /F1 12 Tf 50 750 Td (${text.replace(/[\\()]/g, "\\$&")}) Tj ET\n`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}endstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const [index, object] of objects.entries()) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }
  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.slice(1).map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf);
}

test("registration returns a role-aware token in JSON for bearer authentication", async () => {
  const agent = request.agent(app);
  const { request: registration } = await register(agent);
  const response = await registration.expect(201);
  assert.equal(response.body.user.role, "user");
  assert.equal(jwt.decode(response.body.token).role, "user");
  const cookies = response.headers["set-cookie"] || [];
  assert.equal(cookies.some((value) => value.startsWith("token=")), false);
  agent.auth(response.body.token, { type: "bearer" });
  await agent.get("/api/auth/me").expect(200);
  const csrfToken = await csrf(agent);
  await agent.post("/api/auth/register")
    .set("x-csrf-token", csrfToken)
    .send({
      name: "Long Password",
      email: "long-password@example.test",
      password: "é".repeat(37),
    })
    .expect(400);
});

test("logout revokes the current token across protected routes", async () => {
  const agent = request.agent(app);
  const { user, token: accessToken } = await registerSession(agent);
  await User.updateOne({ _id: user.id }, { role: "admin" });
  await agent.get("/api/admin/users").expect(200);
  await User.updateOne({ _id: user.id }, { status: "disabled" });
  await agent.get("/api/auth/me").expect(401);

  await User.updateOne({ _id: user.id }, { status: "active" });
  await agent.post("/api/auth/logout").expect(200);

  const tokenHash = createHash("sha256").update(accessToken).digest("hex");
  const revokedToken = await RevokedToken.findOne({ tokenHash }).lean();
  assert.ok(revokedToken);
  assert.equal(revokedToken.expiresAt.getTime(), jwt.decode(accessToken).exp * 1000);
  assert.equal(Object.hasOwn(revokedToken, "token"), false);
  const indexes = await RevokedToken.collection.indexes();
  assert.equal(indexes.find((index) => index.key.expiresAt === 1).expireAfterSeconds, 0);

  const protectedRequests = [
    agent.get("/api/auth/me"),
    agent.get("/api/tasks?scope=mine"),
    agent.post("/api/tasks").send({ title: "Revoked request" }),
    agent.patch("/api/tasks/507f1f77bcf86cd799439011").send({ title: "Revoked request" }),
    agent.get("/api/employees"),
    agent.get("/api/uploads"),
    agent.get("/api/notifications"),
    agent.get("/api/admin/users"),
  ];
  for (const protectedRequest of protectedRequests) {
    await protectedRequest.expect(401);
  }
});

test("logout revokes one session without affecting another account or login", async () => {
  const email = `sessions-${Math.random()}@example.test`;
  const credentials = { name: "Session Owner", email, password: "A-safe-password-42" };
  const firstAgent = request.agent(app);
  const secondAgent = request.agent(app);
  const otherAgent = request.agent(app);
  const { token: firstToken } = await registerSession(firstAgent, credentials);
  const secondLogin = await request(app).post("/api/auth/login")
    .send({ email, password: credentials.password })
    .expect(200);
  secondAgent.auth(secondLogin.body.token, { type: "bearer" });
  await registerAndSignIn(otherAgent);

  await firstAgent.post("/api/auth/logout").expect(200);
  await firstAgent.post("/api/auth/logout").expect(401);
  await firstAgent.get("/api/auth/me").expect(401);
  await secondAgent.get("/api/auth/me").expect(200);
  await otherAgent.get("/api/auth/me").expect(200);
  assert.notEqual(firstToken, secondLogin.body.token);
});

test("expired and malformed JWTs are rejected", async () => {
  const { user } = await registerSession(request.agent(app));
  const expiredToken = jwt.sign(
    { role: "user" },
    process.env.JWT_SECRET,
    { algorithm: "HS256", subject: user.id, expiresIn: "-1s" },
  );
  await request(app).get("/api/auth/me")
    .set("Authorization", `Bearer ${expiredToken}`)
    .expect(401);
  await request(app).get("/api/auth/me")
    .set("Authorization", "Bearer malformed.token")
    .expect(401);
  const invalidSignatureToken = jwt.sign(
    { role: "user" },
    "another-secret-that-is-not-the-configured-secret",
    { algorithm: "HS256", subject: user.id, expiresIn: "15m" },
  );
  await request(app).get("/api/auth/me")
    .set("Authorization", `Bearer ${invalidSignatureToken}`)
    .expect(401);
});

test("revocation database failures fail closed on protected endpoints", async () => {
  const { token } = await registerSession(request.agent(app));
  const failingApp = createApp({
    models: {
      ...app.locals.models,
      RevokedToken: {
        exists: async () => {
          throw new Error("Revocation database unavailable");
        },
      },
    },
  });
  const response = await request(failingApp).get("/api/auth/me")
    .set("Authorization", `Bearer ${token}`)
    .expect(500);
  assert.equal(response.body.message, "Internal server error");
});

test("login returns an admin-role JWT without requiring a CSRF token", async () => {
  const email = `admin-${Math.random()}@example.test`;
  const password = "A-safe-password-42";
  await request(app).post("/api/auth/register")
    .send({ name: "Taylor Example", email, password })
    .expect(201);
  await User.updateOne({ email }, { role: "admin" });

  const response = await request(app).post("/api/auth/login")
    .set("Cookie", "token=stale-cookie-token")
    .send({ email, password })
    .expect(200);
  assert.equal(response.body.user.role, "admin");
  assert.equal(jwt.decode(response.body.token).role, "admin");
  await request(app).get("/api/admin/users")
    .set("Authorization", `Bearer ${response.body.token}`)
    .expect(200);
});

test("CORS accepts configured local frontend origins and rejects unknown origins", async () => {
  const allowed = await request(app).options("/api/auth/login")
    .set("Origin", "http://127.0.0.1:5173")
    .set("Access-Control-Request-Method", "POST")
    .expect(204);
  assert.equal(allowed.headers["access-control-allow-credentials"], "true");
  assert.equal(allowed.headers["access-control-allow-origin"], "http://127.0.0.1:5173");
  await request(app).get("/api/health")
    .set("Origin", "https://untrusted.example")
    .expect(403);

  const checkOrigin = (origin, configured) => new Promise((resolve) => {
    createOriginValidator(configured)(origin, (err, ok) => resolve(Boolean(!err && ok)));
  });
  assert.equal(await checkOrigin("https://pulsework-ai-beta.vercel.app", ["https://pulsework-ai-beta.vercel.app/"]), true);
  assert.equal(await checkOrigin("https://pulsework-ai-git-main-sanjay-1359.vercel.app", ["https://pulsework-ai-*.vercel.app"]), true);
  assert.equal(await checkOrigin("https://evil.example.com", ["https://pulsework-ai-*.vercel.app"]), false);
  assert.equal(await checkOrigin("https://pulsework-ai-a.evil.vercel.app", ["https://pulsework-ai-*.vercel.app"]), false);
});

test("login failures are generic and protected admin routes deny users", async () => {
  const agent = request.agent(app);
  await registerAndSignIn(agent);
  const token = await csrf(agent);
  const failed = await agent.post("/api/auth/login")
    .set("x-csrf-token", token)
    .send({ email: "missing@example.test", password: "A-safe-password-42" })
    .expect(401);
  assert.equal(failed.body.message, "Invalid email or password");
  await agent.get("/api/admin/users").expect(403);
});

test("task ownership returns 404 to another user's read and update", async () => {
  const ownerAgent = request.agent(app);
  const otherAgent = request.agent(app);
  const owner = await registerAndSignIn(ownerAgent);
  await registerAndSignIn(otherAgent);
  const task = await Task.create({
    title: "Prepare project handoff",
    description: "Write down the key delivery details for the next owner.",
    dueDate: new Date("2099-01-01T00:00:00.000Z"),
    priority: "Medium",
    createdBy: owner.id,
  });
  const otherCsrf = await csrf(otherAgent);
  await otherAgent.patch(`/api/tasks/${task._id}`)
    .set("x-csrf-token", otherCsrf)
    .send({ status: "Completed" })
    .expect(404);
  assert.equal((await otherAgent.get("/api/tasks").expect(200)).body.tasks.length, 0);
  assert.ok(owner.id);
});

test("assignees can update status and receive assignment and completion notifications", async () => {
  const adminAgent = request.agent(app);
  const assigneeAgent = request.agent(app);
  const owner = await registerAndSignIn(adminAgent);
  await User.updateOne({ _id: owner.id }, { role: "admin" });
  const assignee = await registerAndSignIn(assigneeAgent);
  const employee = await Employee.create({
    name: "Jordan Assignee",
    email: `jordan-${Math.random()}@example.test`,
    department: "Operations",
    title: "Coordinator",
    user: assignee.id,
  });
  const token = await csrf(adminAgent);
  const response = await adminAgent.post("/api/tasks")
    .set("x-csrf-token", token)
    .send({
      title: "Prepare team handoff",
      description: "Document the schedule and dependencies for the incoming team.",
      dueDate: "2099-01-01",
      assignedEmployee: String(employee._id),
    })
    .expect(201);
  assert.equal((await assigneeAgent.get("/api/tasks").expect(200)).body.tasks.length, 1);
  const assigneeCsrf = await csrf(assigneeAgent);
  await assigneeAgent.patch(`/api/tasks/${response.body.task._id}`)
    .set("x-csrf-token", assigneeCsrf)
    .send({ status: "Completed" })
    .expect(200);
  const assigneeNotices = (await assigneeAgent.get("/api/notifications").expect(200)).body.notifications;
  assert.deepEqual(new Set(assigneeNotices.map((notice) => notice.type)), new Set(["assignment", "completion"]));
  const ownerNotices = (await adminAgent.get("/api/notifications").expect(200)).body.notifications;
  assert.equal(ownerNotices.filter((notice) => notice.type === "completion").length, 1);
});

test("only admins can create tasks or assign employees", async () => {
  const adminAgent = request.agent(app);
  const userAgent = request.agent(app);
  const targetAgent = request.agent(app);
  const admin = await registerAndSignIn(adminAgent);
  await User.updateOne({ _id: admin.id }, { role: "admin" });
  const user = await registerAndSignIn(userAgent);
  const targetUser = await registerAndSignIn(targetAgent);
  const employee = await Employee.create({
    name: "Riley Member",
    email: `riley-${Math.random()}@example.test`,
    department: "Engineering",
    title: "Engineer",
    user: targetUser.id,
  });
  const userCsrf = await csrf(userAgent);
  const deniedCreate = await userAgent.post("/api/tasks")
    .set("x-csrf-token", userCsrf)
    .send({
      title: "Blocked assignment",
      description: "Non-admin users should not be able to assign tasks to employees.",
      dueDate: "2099-01-01",
      assignedEmployee: String(employee._id),
    })
    .expect(403);
  assert.equal(deniedCreate.body.message, "Access denied");

  await userAgent.post("/api/tasks")
    .set("x-csrf-token", userCsrf)
    .send({
      title: "Blocked unassigned task",
      description: "Regular users must not be able to create tasks.",
      dueDate: "2099-01-01",
    })
    .expect(403);

  const legacyOwnedTask = await Task.create({
    title: "Existing user-owned task",
    description: "Existing task ownership and status updates remain supported.",
    dueDate: new Date("2099-01-01T00:00:00.000Z"),
    createdBy: user.id,
  });
  await userAgent.patch(`/api/tasks/${legacyOwnedTask._id}`)
    .set("x-csrf-token", userCsrf)
    .send({ assignedEmployee: String(employee._id) })
    .expect(403);

  const adminCsrf = await csrf(adminAgent);
  const adminTask = await adminAgent.post("/api/tasks")
    .set("x-csrf-token", adminCsrf)
    .send({
      title: "Admin-created unassigned task",
      description: "Administrators can create tasks without an employee assignment.",
      dueDate: "2099-01-01",
    })
    .expect(201);
  assert.equal(adminTask.body.task.assignedEmployee, null);

  await userAgent.patch(`/api/tasks/${legacyOwnedTask._id}`)
    .set("x-csrf-token", userCsrf)
    .send({ assignedEmployee: String(employee._id) })
    .expect(403);
  await userAgent.patch(`/api/tasks/${legacyOwnedTask._id}`)
    .set("x-csrf-token", userCsrf)
    .send({ status: "In Progress" })
    .expect(200);
});

test("teams list available users not yet in any active team and auto-link user accounts", async () => {
  await request(app).get("/api/teams/available-users").expect(401);
  const adminAgent = request.agent(app);
  const firstUserAgent = request.agent(app);
  const secondUserAgent = request.agent(app);
  const admin = await registerAndSignIn(adminAgent);
  await User.updateOne({ _id: admin.id }, { role: "admin" });
  const firstUser = await registerAndSignIn(firstUserAgent, { name: "Alpha User" });
  const secondUser = await registerAndSignIn(secondUserAgent, { name: "Beta User" });

  const emptyTeams = await Team.create([
    { name: `Empty-A-${Math.random()}`, members: [], active: true, createdBy: admin.id },
    { name: `Empty-B-${Math.random()}`, members: [], active: true, createdBy: admin.id },
  ]);
  assert.equal(emptyTeams.length, 2);

  await firstUserAgent.get("/api/teams/available-users").expect(403);
  await adminAgent.get("/api/teams/available-users?teamId=invalid").expect(400);

  const initialAvailable = await adminAgent.get("/api/teams/available-users").expect(200);
  const initialIds = new Set(initialAvailable.body.users.map((entry) => entry.id));
  assert.equal(initialIds.has(firstUser.id), true);
  assert.equal(initialIds.has(secondUser.id), true);

  const token = await csrf(adminAgent);
  const created = await adminAgent.post("/api/teams")
    .set("x-csrf-token", token)
    .send({ name: `Team-${Math.random()}`, members: [firstUser.id], active: true })
    .expect(201);
  const teamId = created.body.team._id;
  assert.equal(created.body.team.members.length, 1);
  assert.equal(String(created.body.team.members[0].user), firstUser.id);
  assert.equal(await Employee.countDocuments({ user: firstUser.id }), 1);

  await assert.rejects(
    Team.create({
      name: `Team-Index-${Math.random()}`,
      members: [created.body.team.members[0]._id],
      active: true,
      createdBy: admin.id,
    }),
    (error) => error.code === 11000,
  );
  const inactiveDuplicateTeam = await Team.create({
    name: `Inactive-Team-${Math.random()}`,
    members: [created.body.team.members[0]._id],
    active: false,
    createdBy: admin.id,
  });

  const afterCreate = await adminAgent.get("/api/teams/available-users").expect(200);
  const afterIds = new Set(afterCreate.body.users.map((entry) => entry.id));
  assert.equal(afterIds.has(firstUser.id), false);
  assert.equal(afterIds.has(secondUser.id), true);

  const whenEditing = await adminAgent.get(`/api/teams/available-users?teamId=${teamId}`).expect(200);
  const currentEntry = whenEditing.body.users.find((entry) => entry.id === firstUser.id);
  assert.equal(currentEntry?.inCurrentTeam, true);

  await adminAgent.post("/api/teams")
    .set("x-csrf-token", token)
    .send({ name: `Team-Conflict-${Math.random()}`, members: [firstUser.id], active: true })
    .expect(409);

  await adminAgent.patch(`/api/teams/${teamId}`)
    .set("x-csrf-token", token)
    .send({ members: [] })
    .expect(200);
  const afterRemoval = await adminAgent.get("/api/teams/available-users").expect(200);
  assert.equal(afterRemoval.body.users.some((entry) => entry.id === firstUser.id), true);
  await Team.deleteMany({ _id: { $in: [teamId, ...emptyTeams.map((team) => team._id), inactiveDuplicateTeam._id] } });
});

test("team selection links an existing employee profile to an active user by email", async () => {
  const adminAgent = request.agent(app);
  const userAgent = request.agent(app);
  const admin = await registerAndSignIn(adminAgent);
  await User.updateOne({ _id: admin.id }, { role: "admin" });
  const account = await registerAndSignIn(userAgent, { name: "Profile Match" });
  const employee = await Employee.create({
    name: account.name,
    email: account.email,
    department: "Operations",
    title: "Coordinator",
  });

  const response = await adminAgent.post("/api/teams")
    .set("x-csrf-token", await csrf(adminAgent))
    .send({ name: `Linked-${Math.random()}`, members: [account.id] })
    .expect(201);

  assert.equal(String(response.body.team.members[0]._id), String(employee._id));
  assert.equal(String((await Employee.findById(employee._id)).user), account.id);
});

test("employee profiles with task history cannot be deleted", async () => {
  const adminAgent = request.agent(app);
  const admin = await registerAndSignIn(adminAgent);
  await User.updateOne({ _id: admin.id }, { role: "admin" });
  const token = await csrf(adminAgent);
  const employeeResponse = await adminAgent.post("/api/employees")
    .set("x-csrf-token", token)
    .send({
      name: "Morgan Teammate",
      email: `morgan-${Math.random()}@example.test`,
      department: "Support",
      title: "Specialist",
      user: admin.id,
    })
    .expect(201);
  const employeeId = employeeResponse.body.employee._id;
  await adminAgent.post("/api/tasks")
    .set("x-csrf-token", token)
    .send({
      title: "Review support playbook",
      description: "Update the response playbook before the next quarterly review.",
      dueDate: "2099-01-01",
      assignedEmployee: employeeId,
    })
    .expect(201);
  await adminAgent.delete(`/api/employees/${employeeId}`)
    .set("x-csrf-token", token)
    .expect(409);
  const deactivated = await adminAgent.patch(`/api/employees/${employeeId}`)
    .set("x-csrf-token", token)
    .send({ active: false })
    .expect(200);
  assert.equal(deactivated.body.employee.active, false);
});

test("upload validation checks signatures and responses hide Cloudinary details", async () => {
  const agent = request.agent(app);
  const otherAgent = request.agent(app);
  await registerAndSignIn(agent);
  await registerAndSignIn(otherAgent);
  const token = await csrf(agent);
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l9sAAAAASUVORK5CYII=", "base64");
  const uploaded = await agent.post("/api/uploads")
    .set("x-csrf-token", token)
    .attach("file", png, { filename: "pixel.png", contentType: "image/png" })
    .expect(201);
  assert.equal(uploaded.body.file.filename, "pixel.png");
  assert.equal(Object.hasOwn(uploaded.body.file, "secureUrl"), false);
  assert.equal(Object.hasOwn(uploaded.body.file, "cloudinaryId"), false);
  await otherAgent.get(`/api/uploads/${uploaded.body.file.id}/download`).expect(404);
  const wrongMime = await agent.post("/api/uploads")
    .set("x-csrf-token", token)
    .attach("file", png, { filename: "pixel.pdf", contentType: "application/pdf" })
    .expect(415);
  assert.match(wrongMime.body.message, /does not match/);
  assert.equal((await agent.get("/api/uploads").expect(200)).body.files.length, 1);
});

test("notifications and read state remain scoped to the current user", async () => {
  const first = request.agent(app);
  const second = request.agent(app);
  const firstUser = await registerAndSignIn(first);
  await registerAndSignIn(second);
  const notification = await Notification.create({
    user: firstUser.id,
    type: "overdue",
    eventKey: "test-overdue",
    title: "Task overdue",
    message: "Review the task deadline.",
  });
  assert.equal((await first.get("/api/notifications").expect(200)).body.notifications.length, 1);
  assert.equal((await second.get("/api/notifications").expect(200)).body.notifications.length, 0);
  const secondCsrf = await csrf(second);
  await second.patch(`/api/notifications/${notification._id}/read`)
    .set("x-csrf-token", secondCsrf)
    .expect(404);
});

test("deadline notifications are created idempotently for upcoming and overdue tasks", async () => {
  const user = await User.create({
    name: "Deadline Owner",
    email: `deadline-${Math.random()}@example.test`,
    passwordHash: "not-used-by-this-test",
    role: "user",
    status: "active",
  });
  const now = new Date("2098-12-30T08:00:00.000Z");
  const yesterday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1));
  const laterToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) + 12 * 60 * 60 * 1000);
  await Task.create([
    { title: "Review overdue item", description: "Review the item that has passed its due date.", createdBy: user._id, dueDate: yesterday },
    { title: "Review upcoming item", description: "Review the item that will be due later today.", createdBy: user._id, dueDate: laterToday },
  ]);
  const result = await generateDeadlineNotifications({ Task, Employee, Notification }, now);
  assert.equal(result.overdue, 1);
  assert.equal(result.upcoming, 1);
  await generateDeadlineNotifications({ Task, Employee, Notification }, now);
  const notices = await Notification.find({ user: user._id }).lean();
  assert.equal(notices.filter((notice) => notice.type === "overdue").length, 1);
});

test("AI output is validated and project plans are returned as drafts", async () => {
  const agent = request.agent(app);
  await registerAndSignIn(agent);
  const token = await csrf(agent);
  const taskCount = await Task.countDocuments();
  const draft = await agent.post("/api/ai/task-description")
    .set("x-csrf-token", token)
    .send({ title: "Review vendor contract", context: "Check renewal and delivery terms." })
    .expect(200);
  assert.equal(typeof draft.body.draft.description, "string");

  const planned = await agent.post("/api/ai/project-plan")
    .set("x-csrf-token", token)
    .send({ projectTitle: "Workspace migration", prompt: "Plan the migration for the existing team workspace." })
    .expect(200);
  assert.equal(planned.body.draft, true);
  assert.equal(planned.body.plan.tasks[0].status, "Pending");
  assert.equal(await Task.countDocuments(), taskCount);

  let extractedPrompt = "";
  aiProvider.planProject = async (input) => {
    extractedPrompt = input.prompt;
    return {
      title: "Workspace migration",
      summary: "Move the existing workspace to the new service.",
      tasks: [{
        title: "Prepare migration checklist",
        description: "List every dependency and migration step for the new workspace.",
      }],
    };
  };
  const pdfPlanResponse = await agent.post("/api/ai/project-plan")
    .set("x-csrf-token", token)
    .field("projectTitle", "Syllabus review")
    .attach("file", makePdf("Extracted syllabus milestone"), { filename: "plan.pdf", contentType: "application/pdf" });
  assert.equal(pdfPlanResponse.status, 200, JSON.stringify(pdfPlanResponse.body));
  const pdfPlan = pdfPlanResponse;
  assert.equal(pdfPlan.body.draft, true);
  assert.match(extractedPrompt, /Extracted syllabus milestone/);
  assert.equal(await Task.countDocuments(), taskCount);

  aiProvider.draftTaskDescription = async () => ({ description: "short" });
  await agent.post("/api/ai/task-description")
    .set("x-csrf-token", token)
    .send({ title: "Review vendor contract", context: "" })
    .expect(502);
});

test("startup bootstrap creates an administrator and one sample employee idempotently", async () => {
  const config = {
    adminEmail: "bootstrap-admin@example.test",
    adminPassword: "A-strong-admin-password-42",
    bcryptCost: 10,
    seedSampleEmployee: true,
  };

  const first = await seedBootstrapData(app.locals.models, config);
  assert.equal(first.admin, "created");
  assert.equal(first.sampleEmployee, "created");

  const admin = await User.findOne({ email: config.adminEmail }).select("+passwordHash");
  assert.equal(admin.role, "admin");
  assert.equal(admin.status, "active");
  assert.match(admin.passwordHash, /^\$2[aby]\$/);

  const sampleEmail = "sample.member@example.test";
  assert.equal(await Employee.countDocuments({ email: sampleEmail }), 1);
  const second = await seedBootstrapData(app.locals.models, config);
  assert.equal(second.admin, "unchanged");
  assert.equal(second.sampleEmployee, "exists");
  assert.equal(await Employee.countDocuments({ email: sampleEmail }), 1);
});
