import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.ts";
import { uploadImage } from "../../middlewares/upload.ts";
import * as leaderRequestsController from "./leader-requests.controller.ts";

export const leaderRequestsRouter = Router();
leaderRequestsRouter.use(requireAuth);

leaderRequestsRouter.get("/me", leaderRequestsController.getMine);
leaderRequestsRouter.post("/", uploadImage.single("proof"), leaderRequestsController.create);