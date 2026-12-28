import type { Request, Response } from "express";
import { UPLOAD_DIR } from "../../lib/files.ts";
import { getId } from "../../lib/request.ts";
import { listQuerySchema, reviewSchema } from "./admin.schema.ts";
import * as adminService from "./admin.service.ts";

export async function list(req: Request, res: Response) {
  const { status } = listQuerySchema.parse(req.query);
  res.json(await adminService.listLeaderRequests(status));
}

export async function proof(req: Request, res: Response) {
  const file = await adminService.getProofFile(getId(req));
  res.set("Cache-Control", "no-store");
  res.sendFile(file, { root: UPLOAD_DIR });
}

export async function review(req: Request, res: Response) {
  await adminService.review(getId(req), reviewSchema.parse(req.body));
  res.status(204).end();
}