import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.ts";
import * as meetingsController from "./meetings.controller.ts";

export const meetingsRouter = Router();
meetingsRouter.use(requireAuth);

meetingsRouter.get("/", meetingsController.list);
meetingsRouter.post("/", meetingsController.create);
meetingsRouter.patch("/:id", meetingsController.update);