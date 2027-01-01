import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.ts";
import * as purchasesController from "./purchases.controller.ts";

export const purchasesRouter = Router();
purchasesRouter.use(requireAuth);
purchasesRouter.get("/", purchasesController.list);
purchasesRouter.post("/", purchasesController.create);
purchasesRouter.delete("/:id", purchasesController.remove);

export const customersRouter = Router();
customersRouter.use(requireAuth);
customersRouter.get("/", purchasesController.listCustomers);