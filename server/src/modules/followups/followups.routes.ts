import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.ts";
import * as followUpsController from "./followups.controller.ts";

export const followUpsRouter = Router();
followUpsRouter.use(requireAuth);

followUpsRouter.get("/", followUpsController.list);
followUpsRouter.post("/", followUpsController.create);
followUpsRouter.patch("/:id", followUpsController.update);