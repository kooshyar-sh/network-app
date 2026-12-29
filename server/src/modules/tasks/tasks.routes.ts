import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.ts";
import { requireTeamAccess } from "../../middlewares/require-team-access.ts";
import * as tasksController from "./tasks.controller.ts";

// ساختن و مدیریت وظیفه (بعداً با اشتراک تیم)
export const teamTasksRouter = Router();
teamTasksRouter.use(requireAuth, requireTeamAccess);
teamTasksRouter.get("/", tasksController.listCreated);
teamTasksRouter.post("/", tasksController.create);
teamTasksRouter.delete("/:id", tasksController.remove);

// انجام دادن وظیفه (همیشه رایگان)
export const myTasksRouter = Router();
myTasksRouter.use(requireAuth);
myTasksRouter.get("/", tasksController.listMine);
myTasksRouter.put("/:id/done", tasksController.markDone);
myTasksRouter.delete("/:id/done", tasksController.unmarkDone);