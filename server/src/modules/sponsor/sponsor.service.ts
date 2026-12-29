import { prisma } from "../../lib/prisma.ts";
import { HttpError } from "../../lib/http-error.ts";

export async function getSponsor(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { sponsor: { select: { fullName: true } } },
  });
  return user?.sponsor ?? null;
}

export async function setSponsor(userId: string, inviteCode: string) {
  const sponsor = await prisma.user.findUnique({
    where: { inviteCode },
    select: { id: true, fullName: true, sponsorId: true },
  });
  if (!sponsor) throw new HttpError(404, "کد دعوت پیدا نشد");
  if (sponsor.id === userId) throw new HttpError(400, "نمی‌توانید کد خودتان را وارد کنید");

  // اگر خود کاربر در بالادستِ این شخص باشد، حلقه ساخته می‌شود
  const visited = new Set<string>();
  let nextId = sponsor.sponsorId;
  while (nextId && !visited.has(nextId)) {
    if (nextId === userId) throw new HttpError(400, "این شخص زیرمجموعه‌ی خود شماست");
    visited.add(nextId);
    const user = await prisma.user.findUnique({ where: { id: nextId }, select: { sponsorId: true } });
    nextId = user?.sponsorId ?? null;
  }

  // شرط sponsorId: null یعنی معرف فقط یک بار ثبت می‌شود
  const { count } = await prisma.user.updateMany({
    where: { id: userId, sponsorId: null },
    data: { sponsorId: sponsor.id },
  });
  if (count === 0) throw new HttpError(409, "معرف شما قبلاً ثبت شده است");

  return { fullName: sponsor.fullName };
}