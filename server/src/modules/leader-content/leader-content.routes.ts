import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.ts";
import { requireLeader } from "../../middlewares/require-leader.ts";
import * as controller from "./leader-content.controller.ts";

export const leaderContentRouter = Router();
leaderContentRouter.use(requireAuth, requireLeader);

leaderContentRouter.get("/trainings", controller.listTrainings);
leaderContentRouter.post("/trainings", controller.createTraining);
leaderContentRouter.patch("/trainings/:id", controller.updateTraining);
leaderContentRouter.delete("/trainings/:id", controller.removeTraining);

leaderContentRouter.get("/objections", controller.listObjections);
leaderContentRouter.post("/objections", controller.createObjection);
leaderContentRouter.patch("/objections/:id", controller.updateObjection);
leaderContentRouter.delete("/objections/:id", controller.removeObjection);