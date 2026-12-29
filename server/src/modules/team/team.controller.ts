import type { Request, Response } from "express";
import * as teamService from "./team.service.ts";
import { getId } from "../../lib/request.ts";

export async function getTree(_req: Request, res: Response) {
  res.json(await teamService.getDownline(res.locals.userId));
}

export async function getMemberStats(req: Request, res: Response) {
  res.json(await teamService.getMemberStats(res.locals.userId, getId(req)));
}