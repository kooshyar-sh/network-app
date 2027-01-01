import { z } from "zod";
import { dateTime } from "../../lib/request.ts";

export const createPurchaseSchema = z.object({
  id: z.uuid().optional(),
  contactId: z.uuid("شناسه معتبر نیست"),
  items: z.string().trim().min(2, "محصول را وارد کنید").max(500),
  amount: z.number().int().min(0).max(4_000_000_000, "مبلغ خیلی بزرگ است").nullish(), // تومان
  purchasedAt: dateTime
    .refine((v) => new Date(v).getTime() <= Date.now() + 60_000, "تاریخ خرید نمی‌تواند در آینده باشد")
    .optional(),
  repurchaseDays: z.number().int().min(1).max(365).nullish(), // اگر بیاید، دوره‌ی مشتری عوض می‌شود
});

export const listPurchasesSchema = z.object({ contactId: z.uuid("شناسه معتبر نیست") });

export type CreatePurchaseInput = z.infer<typeof createPurchaseSchema>;