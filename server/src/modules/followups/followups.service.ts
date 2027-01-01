import { prisma } from "../../lib/prisma.ts";
import { HttpError } from "../../lib/http-error.ts";
import type {
  CreateFollowUpInput,
  UpdateFollowUpInput,
} from "./followups.schema.ts";

// فقط پیگیری‌های انجام‌نشده، نزدیک‌ترین اول
export function listFollowUps(ownerId: string) {
  return prisma.followUp.findMany({
    where: {
      ownerId,
      doneAt: null,
      deletedAt: null,
      contact: { deletedAt: null },
    },
    include: { contact: { select: { fullName: true, phone: true } } },
    orderBy: { dueAt: "asc" },
  });
}

export function createFollowUp(ownerId: string, input: CreateFollowUpInput) {
  return prisma.$transaction(async (tx) => {
    const contact = await tx.contact.findFirst({
      where: { id: input.contactId, ownerId, deletedAt: null },
    });
    if (!contact) throw new HttpError(404, "پیدا نشد");

    if (contact.status !== "JOINED" && contact.status !== "CUSTOMER") {
      await tx.contact.update({
        where: { id: contact.id },
        data: { status: "FOLLOW_UP" },
      });
    }

    return tx.followUp.create({ data: { ...input, ownerId } });
  });
}

export async function updateFollowUp(
  ownerId: string,
  id: string,
  { done, ...data }: UpdateFollowUpInput,
) {
  const { count } = await prisma.followUp.updateMany({
    where: { id, ownerId, deletedAt: null },
    data: {
      ...data,
      ...(done === undefined ? {} : { doneAt: done ? new Date() : null }),
    },
  });
  if (count === 0) throw new HttpError(404, "پیدا نشد");

  return prisma.followUp.findUnique({ where: { id } });
}
