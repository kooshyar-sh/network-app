import { z } from "zod";
import { InvitationResult } from "../../generated/prisma/client.ts";

export const createInvitationSchema = z.object({
  id: z.uuid().optional(),
  contactId: z.uuid("شناسه معتبر نیست"),
});

export const setResultSchema = z.object({
  result: z.enum(InvitationResult),
});

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;
export type SetResultInput = z.infer<typeof setResultSchema>;