import { Router } from "express";
import authenticate from "../middleware/authMiddleware.js";
import authorize from "../middleware/authorize.js";
import validate from "../middleware/validate.js";
import { aiDescriptionSchema, aiPlanSchema } from "../validators/schemas.js";
import { draftTaskDescription, planProject } from "../controllers/aiController.js";
import { receiveUpload, validateOptionalFileSignature } from "../middleware/uploadMiddleware.js";

const aiRouter = Router();
aiRouter.use(authenticate, authorize("ai:use"));
aiRouter.post("/task-description", validate(aiDescriptionSchema), draftTaskDescription);
aiRouter.post("/project-plan", receiveUpload, validateOptionalFileSignature, validate(aiPlanSchema), planProject);

export default aiRouter;
