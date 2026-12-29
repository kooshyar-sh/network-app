import { z } from "zod";

export const createTrainingSchema = z.object({
  title: z.string().trim().min(2, "عنوان را وارد کنید").max(150),
  description: z.string().trim().min(2, "توضیحات را وارد کنید").max(10000),
  sortOrder: z.number().int().min(0).max(10000).optional(),
});

export const createObjectionSchema = z.object({
  question: z.string().trim().min(2, "اعتراض را وارد کنید").max(255),
  answer: z.string().trim().min(2, "پاسخ را وارد کنید").max(10000),
});

// در ویرایش، همه‌ی فیلدها اختیاری‌اند ولی حداقل یکی لازم است
const notEmpty = (data: object) => Object.keys(data).length > 0;

export const updateTrainingSchema = createTrainingSchema.partial().refine(notEmpty, "چیزی برای ویرایش نیست");
export const updateObjectionSchema = createObjectionSchema.partial().refine(notEmpty, "چیزی برای ویرایش نیست");

export type CreateTrainingInput = z.infer<typeof createTrainingSchema>;
export type UpdateTrainingInput = z.infer<typeof updateTrainingSchema>;
export type CreateObjectionInput = z.infer<typeof createObjectionSchema>;
export type UpdateObjectionInput = z.infer<typeof updateObjectionSchema>;