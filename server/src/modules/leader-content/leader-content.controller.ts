import type { Request, Response } from "express";
import { getId } from "../../lib/request.ts";
import * as schema from "./leader-content.schema.ts";
import * as service from "./leader-content.service.ts";

// ---------- آموزش‌ها ----------

export async function listTrainings(_req: Request, res: Response) {
  res.json(await service.listTrainings(res.locals.userId));
}

export async function createTraining(req: Request, res: Response) {
  const input = schema.createTrainingSchema.parse(req.body);
  res.status(201).json(await service.createTraining(res.locals.userId, input));
}

export async function updateTraining(req: Request, res: Response) {
  const input = schema.updateTrainingSchema.parse(req.body);
  await service.updateTraining(res.locals.userId, getId(req), input);
  res.status(204).end();
}

export async function removeTraining(req: Request, res: Response) {
  await service.removeTraining(res.locals.userId, getId(req));
  res.status(204).end();
}

// ---------- پاسخ به اعتراض‌ها ----------

export async function listObjections(_req: Request, res: Response) {
  res.json(await service.listObjections(res.locals.userId));
}

export async function createObjection(req: Request, res: Response) {
  const input = schema.createObjectionSchema.parse(req.body);
  res.status(201).json(await service.createObjection(res.locals.userId, input));
}

export async function updateObjection(req: Request, res: Response) {
  const input = schema.updateObjectionSchema.parse(req.body);
  await service.updateObjection(res.locals.userId, getId(req), input);
  res.status(204).end();
}

export async function removeObjection(req: Request, res: Response) {
  await service.removeObjection(res.locals.userId, getId(req));
  res.status(204).end();
}