import { z } from "zod";
import { dateTime } from "../../lib/request.ts";

export const createTaskSchema = z.object({
  title: z.string().trim().min(2, "عنوان را وارد کنید").max(150),
  description: z.string().trim().max(5000).optional(),
  dueAt: dateTime.optional(),
  memberIds: z
    .array(z.uuid("شناسه معتبر نیست"))
    .min(1, "حداقل یک عضو را انتخاب کنید")
    .max(500),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;