import { prisma } from "../../lib/prisma.ts";
import { deleteImage } from "../../lib/files.ts";
import { HttpError } from "../../lib/http-error.ts";
import type { LeaderRequestStatus } from "../../generated/prisma/client.ts";
import type { ReviewInput } from "./admin.schema.ts";

export function listLeaderRequests(status: LeaderRequestStatus) {
  return prisma.leaderRequest.findMany({
    where: { status },
    include: { user: { select: { fullName: true, phone: true, createdAt: true } } },
    orderBy: { createdAt: "asc" },
  });
}

export async function getProofFile(id: string) {
  const request = await prisma.leaderRequest.findUnique({ where: { id } });
  if (!request?.proofFile) throw new HttpError(404, "تصویر پیدا نشد");
  return request.proofFile;
}

export async function review(id: string, { approve, note }: ReviewInput) {
  const request = await prisma.$transaction(async (tx) => {
    const found = await tx.leaderRequest.findUnique({ where: { id } });
    if (!found) throw new HttpError(404, "درخواست پیدا نشد");

    // شرط status از دوبار بررسی شدن جلوگیری می‌کند
    const { count } = await tx.leaderRequest.updateMany({
      where: { id, status: "PENDING" },
      data: {
        status: approve ? "APPROVED" : "REJECTED",
        adminNote: note ?? null,
        reviewedAt: new Date(),
        proofFile: null,
      },
    });
    if (count === 0) throw new HttpError(409, "این درخواست قبلاً بررسی شده است");

    if (approve) {
      await tx.user.update({ where: { id: found.userId }, data: { isLeader: true } });
    }
    return found;
  });

  // مدرک بعد از بررسی پاک می‌شود
  if (request.proofFile) await deleteImage(request.proofFile);
}