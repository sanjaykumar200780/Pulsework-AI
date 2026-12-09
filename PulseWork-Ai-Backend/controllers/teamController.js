import { hasPermission } from "../config/permissions.js";

const MEMBER_FIELDS = "name email title department active user";

async function resolveTeamMembers({ Employee, User }, memberIds) {
  const uniqueIds = [...new Set(memberIds.map(String))];
  if (!uniqueIds.length) return { employeeIds: [] };

  const [employees, users] = await Promise.all([
    Employee.find({ _id: { $in: uniqueIds } }),
    User.find({ _id: { $in: uniqueIds }, status: "active" }).select("name email role status"),
  ]);
  const linkedUserIds = employees.map((employee) => employee.user).filter(Boolean);
  const activeLinkedUsers = linkedUserIds.length
    ? await User.find({ _id: { $in: linkedUserIds }, status: "active" }).select("_id")
    : [];

  const employeeById = new Map(employees.map((employee) => [String(employee._id), employee]));
  const userById = new Map(users.map((user) => [String(user._id), user]));
  const activeLinkedUserIds = new Set(activeLinkedUsers.map((user) => String(user._id)));

  const resolvedIds = [];
  for (const id of uniqueIds) {
    const matchedEmployee = employeeById.get(id);
    if (matchedEmployee) {
      if (!matchedEmployee.active) {
        return { error: "Team members must be active employees", status: 400 };
      }
      if (matchedEmployee.user && !activeLinkedUserIds.has(String(matchedEmployee.user))) {
        return { error: "Team members must have an active linked user account", status: 400 };
      }
      resolvedIds.push(String(matchedEmployee._id));
      continue;
    }

    const matchedUser = userById.get(id);
    if (!matchedUser) {
      return { error: "Team members must be active users or active employees", status: 400 };
    }

    let linkedEmployee = await Employee.findOne({ user: matchedUser._id });
    if (linkedEmployee) {
      if (!linkedEmployee.active) {
        return { error: `${matchedUser.name}'s employee profile is inactive`, status: 400 };
      }
      resolvedIds.push(String(linkedEmployee._id));
      continue;
    }

    linkedEmployee = await Employee.findOne({ email: matchedUser.email });
    if (linkedEmployee) {
      if (!linkedEmployee.active) {
        return { error: `${matchedUser.name}'s employee profile is inactive`, status: 400 };
      }
      if (linkedEmployee.user && String(linkedEmployee.user) !== String(matchedUser._id)) {
        return { error: `Employee email for ${matchedUser.name} is linked to another user`, status: 409 };
      }
      linkedEmployee.user = matchedUser._id;
      await linkedEmployee.save();
      resolvedIds.push(String(linkedEmployee._id));
      continue;
    }

    const createdEmployee = await Employee.create({
      name: matchedUser.name,
      email: matchedUser.email,
      department: "General",
      title: matchedUser.role === "admin" ? "Administrator" : "Team Member",
      user: matchedUser._id,
      active: true,
    });
    resolvedIds.push(String(createdEmployee._id));
  }

  return { employeeIds: [...new Set(resolvedIds)] };
}

async function findMembershipConflict(Team, employeeIds, excludeTeamId = null) {
  if (!employeeIds.length) return null;
  const query = { active: true, members: { $in: employeeIds } };
  if (excludeTeamId) query._id = { $ne: excludeTeamId };
  return Team.findOne(query).select("name").lean();
}

export async function listAvailableUsers(req, res) {
  const { Team, Employee, User } = req.app.locals.models;
  const teamId = req.validated.query?.teamId || null;

  const otherTeamsQuery = teamId ? { active: true, _id: { $ne: teamId } } : { active: true };
  const occupiedEmployeeIds = await Team.find(otherTeamsQuery).distinct("members");
  const occupiedEmployees = occupiedEmployeeIds.length
    ? await Employee.find({ _id: { $in: occupiedEmployeeIds } }).select("user email").lean()
    : [];

  const occupiedUserIds = occupiedEmployees.map((employee) => employee.user).filter(Boolean);
  const occupiedUnlinkedEmails = occupiedEmployees
    .filter((employee) => !employee.user && employee.email)
    .map((employee) => employee.email);

  const inactiveEmployeeUserIds = await Employee.find({ active: false, user: { $ne: null } }).distinct("user");
  const excludedUserIds = [...occupiedUserIds, ...inactiveEmployeeUserIds];

  let currentTeamUserIds = new Set();
  if (teamId) {
    const currentTeam = await Team.findById(teamId).select("members").lean();
    if (currentTeam?.members?.length) {
      const currentEmployees = await Employee.find({ _id: { $in: currentTeam.members }, user: { $ne: null } })
        .select("user")
        .lean();
      currentTeamUserIds = new Set(currentEmployees.map((employee) => String(employee.user)));
    }
  }

  const userFilter = { status: "active" };
  if (excludedUserIds.length) userFilter._id = { $nin: excludedUserIds };
  if (occupiedUnlinkedEmails.length) userFilter.email = { $nin: occupiedUnlinkedEmails };

  const users = await User.find(userFilter).select("name email role").sort({ name: 1 }).lean();
  const linkedEmployees = users.length
    ? await Employee.find({ user: { $in: users.map((user) => user._id) }, active: true })
      .select("_id user title department")
      .lean()
    : [];
  const employeeByUserId = new Map(linkedEmployees.map((employee) => [String(employee.user), employee]));

  return res.json({
    users: users.map((user) => {
      const linked = employeeByUserId.get(String(user._id));
      return {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        employeeId: linked ? String(linked._id) : null,
        title: linked?.title || null,
        department: linked?.department || null,
        inCurrentTeam: currentTeamUserIds.has(String(user._id)),
      };
    }),
  });
}

export async function listTeams(req, res) {
  const { Team, Employee } = req.app.locals.models;
  let query = { active: true };
  if (!hasPermission(req.user.role, "teams:manage")) {
    const memberIds = await Employee.find({ user: req.user._id, active: true }).distinct("_id");
    query = { ...query, members: { $in: memberIds } };
  }
  const teams = await Team.find(query).populate("members", MEMBER_FIELDS).sort({ name: 1 }).lean();
  return res.json({ teams });
}

export async function createTeam(req, res) {
  const { Team, Employee, User } = req.app.locals.models;
  const { name, members = [], active } = req.validated.body;
  const resolved = await resolveTeamMembers({ Employee, User }, members);
  if (resolved.error) return res.status(resolved.status).json({ message: resolved.error });

  if (active !== false) {
    const conflict = await findMembershipConflict(Team, resolved.employeeIds);
    if (conflict) {
      return res.status(409).json({ message: `Selected member already belongs to team "${conflict.name}"` });
    }
  }

  const team = await Team.create({ name, members: resolved.employeeIds, active, createdBy: req.user._id });
  const populated = await Team.findById(team._id).populate("members", MEMBER_FIELDS).lean();
  return res.status(201).json({ team: populated });
}

export async function updateTeam(req, res) {
  const { Team, Employee, User } = req.app.locals.models;
  const team = await Team.findById(req.validated.params.id);
  if (!team) return res.status(404).json({ message: "Team not found" });

  const updates = { ...req.validated.body };
  if (Object.hasOwn(updates, "members")) {
    const resolved = await resolveTeamMembers({ Employee, User }, updates.members);
    if (resolved.error) return res.status(resolved.status).json({ message: resolved.error });
    updates.members = resolved.employeeIds;
  }

  const nextActive = Object.hasOwn(updates, "active") ? updates.active : team.active;
  const nextMembers = Object.hasOwn(updates, "members") ? updates.members : team.members;
  if (nextActive !== false) {
    const conflict = await findMembershipConflict(Team, nextMembers, team._id);
    if (conflict) {
      return res.status(409).json({ message: `Selected member already belongs to team "${conflict.name}"` });
    }
  }

  Object.assign(team, updates);
  await team.save();
  const populated = await Team.findById(team._id).populate("members", MEMBER_FIELDS).lean();
  return res.json({ team: populated });
}
