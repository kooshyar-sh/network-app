import { Router } from "express";
import * as authController from "./auth.controller.ts";
import { requireAuth } from "../../middlewares/require-auth.ts";


export const authRouter = Router();

authRouter.post("/register", authController.register);
authRouter.post("/login", authController.login);
authRouter.get("/me", requireAuth, authController.me);