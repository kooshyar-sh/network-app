import type { Request } from "express";
import { z } from "zod";

export const getId = (req: Request) => z.uuid("شناسه معتبر نیست").parse(req.params.id);
export const dateTime = z.iso.datetime({ offset: true, error: "تاریخ معتبر نیست" });