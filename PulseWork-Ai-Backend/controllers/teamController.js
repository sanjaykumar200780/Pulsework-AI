async function validateMembers(Employee, members) {
  if (!members.length) return true;
  const count = await Employee.countDocuments({ _id: { $in: members }, active: true });
  return count === new Set(members.map(String)).size;
}

export async function listTeams(req, res) {
  const { Team, Employee } = req.app.locals.models;
  let query = { active: true };
  if (req.user.role !== "admin") {
    const memberIds = await Employee.find({ user: req.user._id, active: true }).distinct("_id");
    query = { ...query, members: { $in: memberIds } };
  }
  const teams = await Team.find(query).populate("members", "name title department active").sort({ name: 1 }).lean();
  return res.json({ teams });
}

export async function createTeam(req, res) {
  const { Team, Employee } = req.app.locals.models;
  const { name, members = [], active } = req.validated.body;
  if (!await validateMembers(Employee, members)) return res.status(400).json({ message: "Team members must be active employees" });
  const team = await Team.create({ name, members, active, createdBy: req.user._id });
  return res.status(201).json({ team });
}

export async function updateTeam(req, res) {
  const { Team, Employee } = req.app.locals.models;
  const team = await Team.findById(req.validated.params.id);
  if (!team) return res.status(404).json({ message: "Team not found" });
  if (req.validated.body.members && !await validateMembers(Employee, req.validated.body.members)) {
    return res.status(400).json({ message: "Team members must be active employees" });
  }
  Object.assign(team, req.validated.body);
  await team.save();
  return res.json({ team });
}
