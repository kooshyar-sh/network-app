import { z } from "zod";
import { MeetingResult } from "../../generated/prisma/client.ts";
import { dateTime } from "../../lib/request.ts";

export const createMeetingSchema = z.object({
  id: z.uuid().optional(),
  contactId: z.uuid("شناسه معتبر نیست"),
  scheduledAt: dateTime,
});

export const updateMeetingSchema = z
  .object({
    scheduledAt: dateTime,
    result: z.enum(MeetingResult),
    notes: z.string().trim().max(2000),
  })
  .partial();

export type CreateMeetingInput = z.infer<typeof createMeetingSchema>;
export type UpdateMeetingInput = z.infer<typeof updateMeetingSchema>;