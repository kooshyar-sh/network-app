import { z } from "zod";

// ۰۹۱۲ فارسی یا عربی را به 0912 تبدیل می‌کند
const toEnglishDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

export const phone = z
  .string()
  .transform(toEnglishDigits)
  .pipe(z.string().regex(/^09\d{9}$/, "شماره موبایل معتبر نیست"));

export const registerSchema = z.object({
  fullName: z.string().trim().min(3, "نام را کامل وارد کنید").max(100),
  phone,
  password: z.string().min(8, "رمز حداقل ۸ نویسه باشد").max(72),
  inviteCode: z.string().trim().toUpperCase().optional(), // کد معرف
});

export const loginSchema = z.object({
  phone,
  password: z.string().min(1, "رمز را وارد کنید"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
