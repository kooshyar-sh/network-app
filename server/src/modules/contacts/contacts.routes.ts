import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.ts";
import * as contactsController from "./contacts.controller.ts";

export const contactsRouter = Router();
contactsRouter.use(requireAuth); // همه‌ی مسیرها محافظت می‌شوند

contactsRouter.get("/", contactsController.list);
contactsRouter.post("/", contactsController.create);
contactsRouter.patch("/:id", contactsController.update);
contactsRouter.delete("/:id", contactsController.remove);