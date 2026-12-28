import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.ts";
import * as invitationsController from "./invitations.controller.ts";

export const invitationsRouter = Router();
invitationsRouter.use(requireAuth);

invitationsRouter.get("/", invitationsController.list);
invitationsRouter.post("/", invitationsController.create);
invitationsRouter.patch("/:id", invitationsController.setResult);