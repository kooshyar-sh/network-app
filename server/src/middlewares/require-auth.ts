import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { HttpError } from "../lib/http-error.ts";

export const requireAuth: RequestHandler = (req, res, next) => {
  const [type, token] = req.headers.authorization?.split(" ") ?? [];
  if (type !== "Bearer" || !token) throw new HttpError(401, "ابتدا وارد شوید");

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!);
    if (typeof payload === "string" || !payload.sub) throw new Error();
    res.locals.userId = payload.sub; // برای مراحل بعدی
  } catch {
    throw new HttpError(401, "دوباره وارد شوید");
  }
  next();
};