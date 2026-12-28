import type { RequestHandler } from "express";
import { prisma } from "../lib/prisma.ts";
import { HttpError } from "../lib/http-error.ts";

// بعد از requireAuth؛ نقش همیشه از دیتابیس خوانده می‌شود
export const requireAdmin: RequestHandler = async (_req, res, next) => {
  const user = await prisma.user.findUnique({ where: { id: res.locals.userId } });
  if (user?.role !== "ADMIN") throw new HttpError(403, "دسترسی ندارید");
  next();
};