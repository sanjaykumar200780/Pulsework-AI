import test from "node:test";
import assert from "node:assert/strict";
import { createTask, updateTask } from "../controllers/taskController.js";
import { createTeam, listAvailableUsers, updateTeam } from "../controllers/teamController.js";

function makeRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

function makeQuery(rows) {
  const result = rows;
  return {
    select() { return this; },
    sort() { return this; },
    populate() { return this; },
    lean: async () => result,
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
    distinct: async (field) => {
      const values = new Set();
      for (const row of result) {
        const val = row[field];
        if (Array.isArray(val)) val.forEach((item) => values.add(item));
        else if (val != null) values.add(val);
      }
      return [...values];
    },
  };
}

test("taskController blocks non-admin assignment on create and update", async () => {
  const reqCreate = {
    user: { _id: "u1", role: "user" },
    validated: {
      body: {
        title: "Assign test",
        description: "Non-admin user tries to assign an employee.",
        dueDate: "2099-01-01",
        assignedEmployee: "e1",
      },
    },
    app: { locals: { models: { Task: {} } } },
  };
  const resCreate = makeRes();
  await createTask(reqCreate, resCreate);
  assert.equal(resCreate.statusCode, 403);
  assert.match(resCreate.body.message, /Only admins/);

  const existingTask = {
    _id: "t1",
    createdBy: "u1",
    assignedEmployee: null,
    status: "Pending",
    save: async () => {},
  };
  const reqUpdate = {
    user: { _id: "u1", role: "user" },
    validated: {
      params: { id: "t1" },
      body: { assignedEmployee: "e1" },
    },
    app: {
      locals: {
        models: {
          Employee: { find: () => makeQuery([]), exists: async () => false },
          Team: { find: () => makeQuery([]) },
          Task: { findOne: async () => existingTask },
        },
      },
    },
  };
  const resUpdate = makeRes();
  await updateTask(reqUpdate, resUpdate);
  assert.equal(resUpdate.statusCode, 403);
  assert.match(resUpdate.body.message, /Only admins/);
});

test("teamController filters out users already in active teams and resolves user IDs", async () => {
  const users = [
    { _id: "u1", name: "Alice", email: "alice@example.test", role: "user", status: "active" },
    { _id: "u2", name: "Bob", email: "bob@example.test", role: "user", status: "active" },
  ];
  const employees = [
    { _id: "e1", name: "Alice", email: "alice@example.test", user: "u1", active: true, title: "Team Member", department: "General" },
  ];
  const teams = [
    { _id: "team1", name: "Core", members: ["e1"], active: true },
  ];

  const matchesFilter = (doc, filter = {}) => Object.entries(filter).every(([key, cond]) => {
    if (key === "_id" && cond?.$in) return cond.$in.map(String).includes(String(doc._id));
    if (key === "_id" && cond?.$nin) return !cond.$nin.map(String).includes(String(doc._id));
    if (key === "_id" && cond?.$ne) return String(doc._id) !== String(cond.$ne);
    if (key === "members" && cond?.$in) return (doc.members || []).some((m) => cond.$in.map(String).includes(String(m)));
    if (key === "user" && cond?.$ne === null) return doc.user != null;
    if (key === "user" && cond?.$in) return cond.$in.map(String).includes(String(doc.user));
    if (key === "email" && cond?.$nin) return !cond.$nin.includes(doc.email);
    return doc[key] === cond;
  });

  const models = {
    User: {
      find: (filter) => makeQuery(users.filter((u) => matchesFilter(u, filter))),
    },
    Employee: {
      find: (filter) => makeQuery(employees.filter((e) => matchesFilter(e, filter))),
      findOne: async (filter) => employees.find((e) => matchesFilter(e, filter)) || null,
      create: async (doc) => {
        const created = { _id: `e${employees.length + 1}`, ...doc };
        employees.push(created);
        return created;
      },
    },
    Team: {
      find: (filter) => makeQuery(teams.filter((t) => matchesFilter(t, filter))),
      findById: (id) => {
        const found = teams.find((t) => String(t._id) === String(id)) || null;
        return {
          select: () => ({ lean: async () => found }),
          populate: () => ({ lean: async () => found ? { ...found, members: employees.filter((e) => found.members.includes(String(e._id))) } : null }),
          then: (resolve) => resolve(found ? {
            ...found,
            save: async function save() {
              const idx = teams.findIndex((t) => String(t._id) === String(this._id));
              teams[idx] = { ...teams[idx], ...this };
            },
          } : null),
        };
      },
      findOne: (filter) => ({
        select: () => ({
          lean: async () => teams.find((t) => matchesFilter(t, filter)) || null,
        }),
      }),
      create: async (doc) => {
        const created = { _id: `team${teams.length + 1}`, ...doc };
        teams.push(created);
        return created;
      },
    },
  };

  // Bob is available, Alice is already in team1
  const resAvail = makeRes();
  await listAvailableUsers({ validated: { query: {} }, app: { locals: { models } } }, resAvail);
  assert.equal(resAvail.statusCode, 200);
  assert.deepEqual(resAvail.body.users.map((u) => u.id), ["u2"]);

  // Editing team1 shows Alice (inCurrentTeam: true) and Bob (inCurrentTeam: false)
  const resEditAvail = makeRes();
  await listAvailableUsers({ validated: { query: { teamId: "team1" } }, app: { locals: { models } } }, resEditAvail);
  assert.equal(resEditAvail.statusCode, 200);
  assert.deepEqual(
    resEditAvail.body.users.map((u) => ({ id: u.id, inCurrentTeam: u.inCurrentTeam })),
    [{ id: "u1", inCurrentTeam: true }, { id: "u2", inCurrentTeam: false }],
  );

  // Creating a second team with Alice fails with 409
  const resConflict = makeRes();
  await createTeam(
    { user: { _id: "admin1" }, validated: { body: { name: "Second", members: ["u1"], active: true } }, app: { locals: { models } } },
    resConflict,
  );
  assert.equal(resConflict.statusCode, 409);

  // Creating a second team with Bob succeeds and auto-creates Bob's Employee profile
  const resCreate = makeRes();
  await createTeam(
    { user: { _id: "admin1" }, validated: { body: { name: "Second", members: ["u2"], active: true } }, app: { locals: { models } } },
    resCreate,
  );
  assert.equal(resCreate.statusCode, 201);
  assert.equal(resCreate.body.team.members.length, 1);
  assert.equal(resCreate.body.team.members[0].user, "u2");

  // Updating team1 to remove Alice succeeds and makes Alice available again
  const resUpdate = makeRes();
  await updateTeam(
    { user: { _id: "admin1" }, validated: { params: { id: "team1" }, body: { members: [] } }, app: { locals: { models } } },
    resUpdate,
  );
  assert.equal(resUpdate.statusCode, 200);
  const resAfter = makeRes();
  await listAvailableUsers({ validated: { query: {} }, app: { locals: { models } } }, resAfter);
  assert.deepEqual(resAfter.body.users.map((u) => u.id), ["u1"]);
});
