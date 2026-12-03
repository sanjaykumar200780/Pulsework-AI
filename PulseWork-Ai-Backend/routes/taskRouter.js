import { Router } from "express";
import { z } from "zod";
import authenticate from "../middleware/authMiddleware.js";
import authorize from "../middleware/authorize.js";
import validate from "../middleware/validate.js";
import { objectId, taskCreateSchema, taskUpdateSchema } from "../validators/schemas.js";
import { createTask, deleteTask, getStats, listTasks, updateTask } from "../controllers/taskController.js";

const idParams = z.object({ params: z.object({ id: objectId }) });
const taskRouter = Router();
taskRouter.use(authenticate, authorize("tasks:read"));
taskRouter.get("/stats", getStats);
taskRouter.get("/", listTasks);
taskRouter.post("/", authorize("tasks:create"), validate(taskCreateSchema), createTask);
taskRouter.patch("/:id", validate(taskUpdateSchema), updateTask);
taskRouter.delete("/:id", validate(idParams), deleteTask);

export default taskRouter;
