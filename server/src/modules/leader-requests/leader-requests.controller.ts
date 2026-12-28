import type { Request, Response } from "express";
import { HttpError } from "../../lib/http-error.ts";
import { createLeaderRequestSchema } from "./leader-requests.schema.ts";
import * as leaderRequestsService from "./leader-requests.service.ts";

export async function getMine(_req: Request, res: Response) {
  res.json(await leaderRequestsService.getLatest(res.locals.userId));
}

export async function create(req: Request, res: Response) {
  const input = createLeaderRequestSchema.parse(req.body);
  if (!req.file) throw new HttpError(400, "تصویر مدرک را انتخاب کنید");
  res.status(201).json(await leaderRequestsService.create(res.locals.userId, input, req.file.buffer));
}