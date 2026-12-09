import { Router } from "express";
import { z } from "zod";
import authenticate from "../middleware/authMiddleware.js";
import authorize from "../middleware/authorize.js";
import validate from "../middleware/validate.js";
import {
  availableTeamUsersQuerySchema,
  objectId,
  teamSchema,
  teamUpdateSchema,
} from "../validators/schemas.js";
import { createTeam, listAvailableUsers, listTeams, updateTeam } from "../controllers/teamController.js";

const idParams = z.object({ params: z.object({ id: objectId }) });
const teamRouter = Router();
teamRouter.use(authenticate, authorize("teams:read"));
teamRouter.get("/", listTeams);
teamRouter.get("/available-users", authorize("teams:manage"), validate(availableTeamUsersQuerySchema), listAvailableUsers);
teamRouter.post("/", authorize("teams:manage"), validate(teamSchema), createTeam);
teamRouter.patch("/:id", authorize("teams:manage"), validate(teamUpdateSchema), updateTeam);
teamRouter.delete("/:id", authorize("teams:manage"), validate(idParams), async (req, res) => {
  const { Team, Task } = req.app.locals.models;
  const team = await Team.findById(req.validated.params.id);
  if (!team) return res.status(404).json({ message: "Team not found" });
  if (await Task.exists({ team: team._id })) {
    team.active = false;
    await team.save();
    return res.json({ message: "Team deactivated because it has task history" });
  }
  await team.deleteOne();
  return res.json({ message: "Team deleted" });
});

export default teamRouter;
