import type { Request, Response } from "express";
import { getId } from "../../lib/request.ts";
import { createTaskSchema } from "./tasks.schema.ts";
import * as tasksService from "./tasks.service.ts";

export async function create(req: Request, res: Response) {
  const input = createTaskSchema.parse(req.body);
  res.status(201).json(await tasksService.create(res.locals.userId, input));
}

export async function listCreated(_req: Request, res: Response) {
  res.json(await tasksService.listCreated(res.locals.userId));
}

export async function remove(req: Request, res: Response) {
  await tasksService.remove(res.locals.userId, getId(req));
  res.status(204).end();
}

export async function listMine(_req: Request, res: Response) {
  res.json(await tasksService.listMine(res.locals.userId));
}

export async function markDone(req: Request, res: Response) {
  await tasksService.setDone(res.locals.userId, getId(req), true);
  res.status(204).end();
}

export async function unmarkDone(req: Request, res: Response) {
  await tasksService.setDone(res.locals.userId, getId(req), false);
  res.status(204).end();
}