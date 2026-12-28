import { z } from "zod";
import { phone } from "../auth/auth.schema.ts";

export const createLeaderRequestSchema = z.object({
  companyName: z.string().trim().min(2, "نام شرکت را وارد کنید").max(100),
  marketerCode: z.string().trim().min(1, "کد بازاریابی را وارد کنید").max(50),
  rankTitle: z.string().trim().min(1, "رتبه را وارد کنید").max(50),
  contactPhone: phone,
});

export type CreateLeaderRequestInput = z.infer<typeof createLeaderRequestSchema>;