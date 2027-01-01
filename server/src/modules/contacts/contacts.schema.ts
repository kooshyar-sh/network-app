import { z } from "zod";
import { ContactGoal, ContactStatus } from "../../generated/prisma/client.ts";
import { phone } from "../auth/auth.schema.ts";

const fields = {
  fullName: z.string().trim().min(2, "نام را وارد کنید").max(100),
  phone: phone.nullish(),
  job: z.string().trim().max(100).nullish(),
  age: z.number().int().min(10, "سن معتبر نیست").max(100, "سن معتبر نیست").nullish(),
  relation: z.string().trim().max(50).nullish(),
  closeness: z.number().int().min(1).max(5, "صمیمیت باید ۱ تا ۵ باشد"),
  notes: z.string().trim().max(2000).nullish(),
  goal: z.enum(ContactGoal).optional(), // اگر نیاید، دیتابیس BUSINESS می‌گذارد
  repurchaseDays: z.number().int().min(1).max(365, "دوره حداکثر ۳۶۵ روز است").nullish(),
};

export const createContactSchema = z.object({
  id: z.uuid().optional(), // برای ساخت آفلاین روی گوشی
  ...fields,
});

export const updateContactSchema = z
  .object({ ...fields, status: z.enum(ContactStatus) })
  .partial();

// دسته‌بندی لیست: GET /contacts?group=...
export const listContactsSchema = z.object({
  group: z.enum(["business", "customer", "regular"]).optional(),
});

export type CreateContactInput = z.infer<typeof createContactSchema>;
export type UpdateContactInput = z.infer<typeof updateContactSchema>;
export type ContactGroup = z.infer<typeof listContactsSchema>["group"];