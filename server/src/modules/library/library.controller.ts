import type { Request, Response } from "express";
import { getId } from "../../lib/request.ts";
import * as libraryService from "./library.service.ts";

export async function listTrainings(_req: Request, res: Response) {
  res.json(await libraryService.listTrainings(res.locals.userId));
}

export async function listObjections(_req: Request, res: Response) {
  res.json(await libraryService.listObjections(res.locals.userId));
}

export async function markDone(req: Request, res: Response) {
  await libraryService.markDone(res.locals.userId, getId(req));
  res.status(204).end();
}

export async function unmarkDone(req: Request, res: Response) {
  await libraryService.unmarkDone(res.locals.userId, getId(req));
  res.status(204).end();
}