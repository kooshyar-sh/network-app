import { z } from "zod";

export const setSponsorSchema = z.object({
  inviteCode: z.string().trim().min(1, "کد دعوت را وارد کنید").max(12),
});