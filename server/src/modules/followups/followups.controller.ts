import type { Request, Response } from "express";
import { getId } from "../../lib/request.ts";
import { createFollowUpSchema, updateFollowUpSchema } from "./followups.schema.ts";
import * as followUpsService from "./followups.service.ts";

export async function list(_req: Request, res: Response) {
  res.json(await followUpsService.listFollowUps(res.locals.userId));
}

export async function create(req: Request, res: Response) {
  const input = createFollowUpSchema.parse(req.body);
  res.status(201).json(await followUpsService.createFollowUp(res.locals.userId, input));
}

export async function update(req: Request, res: Response) {
  const input = updateFollowUpSchema.parse(req.body);
  res.json(await followUpsService.updateFollowUp(res.locals.userId, getId(req), input));
}