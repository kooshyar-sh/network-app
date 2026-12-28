import type { Request, Response } from "express";
import { getId } from "../../lib/request.ts";
import { createMeetingSchema, updateMeetingSchema } from "./meetings.schema.ts";
import * as meetingsService from "./meetings.service.ts";

export async function list(_req: Request, res: Response) {
  res.json(await meetingsService.listMeetings(res.locals.userId));
}

export async function create(req: Request, res: Response) {
  const input = createMeetingSchema.parse(req.body);
  res.status(201).json(await meetingsService.createMeeting(res.locals.userId, input));
}

export async function update(req: Request, res: Response) {
  const input = updateMeetingSchema.parse(req.body);
  res.json(await meetingsService.updateMeeting(res.locals.userId, getId(req), input));
}