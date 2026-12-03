import { Router } from "express";
import { z } from "zod";
import authenticate from "../middleware/authMiddleware.js";
import authorize from "../middleware/authorize.js";
import validate from "../middleware/validate.js";
import { objectId } from "../validators/schemas.js";
import { listNotifications, markNotificationRead } from "../controllers/notificationController.js";

const idParams = z.object({ params: z.object({ id: objectId }) });
const notificationRouter = Router();
notificationRouter.use(authenticate, authorize("notifications:own"));
notificationRouter.get("/", listNotifications);
notificationRouter.patch("/:id/read", validate(idParams), markNotificationRead);

export default notificationRouter;
