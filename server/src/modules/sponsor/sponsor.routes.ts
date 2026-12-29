import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.ts";
import * as sponsorController from "./sponsor.controller.ts";

export const sponsorRouter = Router();
sponsorRouter.use(requireAuth);

sponsorRouter.get("/", sponsorController.getSponsor);
sponsorRouter.post("/", sponsorController.setSponsor);