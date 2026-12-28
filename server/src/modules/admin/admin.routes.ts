import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.ts";
import { requireAdmin } from "../../middlewares/require-admin.ts";
import * as adminController from "./admin.controller.ts";

export const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

adminRouter.get("/leader-requests", adminController.list);
adminRouter.get("/leader-requests/:id/proof", adminController.proof);
adminRouter.patch("/leader-requests/:id", adminController.review);