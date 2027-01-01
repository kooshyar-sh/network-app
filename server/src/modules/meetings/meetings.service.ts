import { prisma } from "../../lib/prisma.ts";
import { HttpError } from "../../lib/http-error.ts";
import type {
  CreateMeetingInput,
  UpdateMeetingInput,
} from "./meetings.schema.ts";
import { markAsJoined } from "../../lib/contact-rules.ts";
import type { Prisma } from "../../generated/prisma/client.ts";


export function listMeetings(ownerId: string) {
  return prisma.meeting.findMany({
    where: { ownerId, deletedAt: null, contact: { deletedAt: null } },
    include: { contact: { select: { fullName: true, phone: true } } },
    orderBy: { scheduledAt: "asc" },
  });
}

export async function createMeeting(
  ownerId: string,
  input: CreateMeetingInput,
) {
  const contact = await prisma.contact.findFirst({
    where: { id: input.contactId, ownerId, deletedAt: null },
  });
  if (!contact) throw new HttpError(404, "پیدا نشد");

  return prisma.meeting.create({ data: { ...input, ownerId } });
}

// نتیجه‌ی جلسه وضعیت و هدف فرد را تعیین می‌کند
async function applyResult(tx: Prisma.TransactionClient, contactId: string, result: UpdateMeetingInput["result"]) {
  if (!result || result === "PENDING" || result === "NO_SHOW") return;
  if (result === "JOINED") return markAsJoined(tx, contactId);

  const contact = await tx.contact.findUniqueOrThrow({ where: { id: contactId } });
  if (contact.status === "JOINED") {
    // عضو تیم دیگر به قیف برنمی‌گردد
    if (result === "BOUGHT") throw new HttpError(400, "این شخص عضو تیم است و مشتری نمی‌شود");
    return;
  }

  const data =
    result === "BOUGHT"
      ? { status: "CUSTOMER" as const, goal: "CUSTOMER" as const }
      : { status: result === "REJECTED" ? ("REJECTED" as const) : ("FOLLOW_UP" as const) };
  await tx.contact.update({ where: { id: contactId }, data });
}

export function updateMeeting(ownerId: string, id: string, input: UpdateMeetingInput) {
  return prisma.$transaction(async (tx) => {
    const meeting = await tx.meeting.findFirst({ where: { id, ownerId, deletedAt: null } });
    if (!meeting) throw new HttpError(404, "پیدا نشد");

    await applyResult(tx, meeting.contactId, input.result);

    return tx.meeting.update({ where: { id }, data: input });
  });
}