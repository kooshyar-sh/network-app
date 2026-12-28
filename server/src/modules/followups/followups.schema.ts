import { z } from "zod";
import { dateTime } from "../../lib/request.ts";

export const createFollowUpSchema = z.object({
  id: z.uuid().optional(),
  contactId: z.uuid("شناسه معتبر نیست"),
  dueAt: dateTime,
  scenario: z.string().trim().max(2000).optional(),
});

export const updateFollowUpSchema = z
  .object({
    dueAt: dateTime,
    scenario: z.string().trim().max(2000),
    outcome: z.string().trim().max(2000),
    done: z.boolean(),
  })
  .partial();

export type CreateFollowUpInput = z.infer<typeof createFollowUpSchema>;
export type UpdateFollowUpInput = z.infer<typeof updateFollowUpSchema>;