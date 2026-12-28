import type { Request, Response } from "express";
import { z } from "zod";
import { createInvitationSchema, setResultSchema } from "./invitations.schema.ts";
import * as invitationsService from "./invitations.service.ts";

export async function list(_req: Request, res: Response) {
  res.json(await invitationsService.listInvitations(res.locals.userId));
}

export async function create(req: Request, res: Response) {
  const input = createInvitationSchema.parse(req.body);
  res.status(201).json(await invitationsService.createInvitation(res.locals.userId, input));
}

export async function setResult(req: Request, res: Response) {
  const id = z.uuid("شناسه معتبر نیست").parse(req.params.id);
  const input = setResultSchema.parse(req.body);
  res.json(await invitationsService.setResult(res.locals.userId, id, input));
}