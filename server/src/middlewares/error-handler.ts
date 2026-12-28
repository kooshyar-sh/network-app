import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { HttpError } from "../lib/http-error.ts";
import { MulterError } from "multer";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({ message: err.issues[0]?.message });
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  if (err instanceof MulterError) {
    res.status(400).json({ message: "فایل معتبر نیست (حداکثر ۳ مگابایت)" });
    return;
  }
  console.error(err);
  res.status(500).json({ message: "خطای سرور" });
};
