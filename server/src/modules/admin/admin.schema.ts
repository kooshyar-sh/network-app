import { z } from "zod";
import { LeaderRequestStatus } from "../../generated/prisma/client.ts";

export const listQuerySchema = z.object({
  status: z.enum(LeaderRequestStatus).default("PENDING"),
});

export const reviewSchema = z
  .object({
    approve: z.boolean(),
    note: z.string().trim().max(500).optional(),
  })
  .refine((v) => v.approve || v.note, { message: "دلیل رد را بنویسید" });

export type ReviewInput = z.infer<typeof reviewSchema>;