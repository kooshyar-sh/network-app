import { prisma } from "../../lib/prisma.ts";
import { saveImage } from "../../lib/files.ts";
import { HttpError } from "../../lib/http-error.ts";
import type { CreateLeaderRequestInput } from "./leader-requests.schema.ts";

// نام فایل به کاربر برنمی‌گردد
const publicFields = { id: true, status: true, adminNote: true, createdAt: true } as const;

export function getLatest(userId: string) {
  return prisma.leaderRequest.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: publicFields,
  });
}

export async function create(userId: string, input: CreateLeaderRequestInput, image: Buffer) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new HttpError(404, "کاربر پیدا نشد");
  if (user.isLeader) throw new HttpError(409, "شما قبلاً لیدر تأیید شده‌اید");

  const pending = await prisma.leaderRequest.findFirst({ where: { userId, status: "PENDING" } });
  if (pending) throw new HttpError(409, "درخواست شما در حال بررسی است");

  const proofFile = await saveImage(image);
  return prisma.leaderRequest.create({
    data: { ...input, userId, proofFile },
    select: publicFields,
  });
}