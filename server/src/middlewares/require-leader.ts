import type { RequestHandler } from "express";
import { prisma } from "../lib/prisma.ts";
import { HttpError } from "../lib/http-error.ts";

// بعد از requireAuth
export const requireLeader: RequestHandler = async (_req, res, next) => {
  const user = await prisma.user.findUnique({ where: { id: res.locals.userId } });
  if (!user?.isLeader) throw new HttpError(403, "این بخش مخصوص لیدرهاست");
  next();
};