import type { Request, Response } from "express";
import { setSponsorSchema } from "./sponsor.schema.ts";
import * as sponsorService from "./sponsor.service.ts";

export async function getSponsor(_req: Request, res: Response) {
  res.json(await sponsorService.getSponsor(res.locals.userId));
}

export async function setSponsor(req: Request, res: Response) {
  const { inviteCode } = setSponsorSchema.parse(req.body);
  res.json(await sponsorService.setSponsor(res.locals.userId, inviteCode));
}