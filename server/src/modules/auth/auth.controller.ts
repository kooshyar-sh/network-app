import type { Request, Response } from "express";
import { loginSchema, registerSchema } from "./auth.schema.ts";
import * as authService from "./auth.service.ts";

export async function register(req: Request, res: Response) {
  const input = registerSchema.parse(req.body);
  res.status(201).json(await authService.register(input));
}

export async function login(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);
  res.json(await authService.login(input));
}

export async function me(_req: Request, res: Response) {
  res.json(await authService.getMe(res.locals.userId));
}