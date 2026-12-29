import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.ts";
import * as libraryController from "./library.controller.ts";

export const libraryRouter = Router();
libraryRouter.use(requireAuth);

libraryRouter.get("/trainings", libraryController.listTrainings);
libraryRouter.put("/trainings/:id/done", libraryController.markDone);
libraryRouter.delete("/trainings/:id/done", libraryController.unmarkDone);
libraryRouter.get("/objections", libraryController.listObjections);