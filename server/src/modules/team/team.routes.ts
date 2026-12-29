import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.ts";
import { requireTeamAccess } from "../../middlewares/require-team-access.ts";
import * as teamController from "./team.controller.ts";

export const teamRouter = Router();
teamRouter.use(requireAuth, requireTeamAccess);

teamRouter.get("/tree", teamController.getTree);

teamRouter.get("/members/:id/stats", teamController.getMemberStats);