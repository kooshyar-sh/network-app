import { prisma } from "../../lib/prisma.ts";
import { HttpError } from "../../lib/http-error.ts";
import type { CreateMeetingInput, UpdateMeetingInput } from "./meetings.schema.ts";

// نتیجه‌ی جلسه وضعیت فرد را تعیین می‌کند
const statusByResult = {
  JOINED: "JOINED",
  NEEDS_FOLLOW_UP: "FOLLOW_UP",
  REJECTED: "REJECTED",
} as const;

export function listMeetings(ownerId: string) {
  return prisma.meeting.findMany({
    where: { ownerId, deletedAt: null, contact: { deletedAt: null } },
    include: { contact: { select: { fullName: true, phone: true } } },
    orderBy: { scheduledAt: "asc" },
  });
}

export async function createMeeting(ownerId: string, input: CreateMeetingInput) {
  const contact = await prisma.contact.findFirst({
    where: { id: input.contactId, ownerId, deletedAt: null },
  });
  if (!contact) throw new HttpError(404, "پیدا نشد");

  return prisma.meeting.create({ data: { ...input, ownerId } });
}

export function updateMeeting(ownerId: string, id: string, input: UpdateMeetingInput) {
  return prisma.$transaction(async (tx) => {
    const meeting = await tx.meeting.findFirst({ where: { id, ownerId, deletedAt: null } });
    if (!meeting) throw new HttpError(404, "پیدا نشد");

    if (input.result && input.result !== "PENDING" && input.result !== "NO_SHOW") {
      await tx.contact.update({
        where: { id: meeting.contactId },
        data: { status: statusByResult[input.result] },
      });
    }

    return tx.meeting.update({ where: { id }, data: input });
  });
}