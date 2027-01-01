import { prisma } from "../../lib/prisma.ts";
import { HttpError } from "../../lib/http-error.ts";
import type {
  CreateInvitationInput,
  SetResultInput,
} from "./invitations.schema.ts";

export function listInvitations(ownerId: string) {
  return prisma.invitation.findMany({
    where: { ownerId, deletedAt: null, contact: { deletedAt: null } },
    include: { contact: { select: { fullName: true, phone: true } } },
    orderBy: [{ round: "desc" }, { invitedAt: "desc" }],
  });
}

export function createInvitation(
  ownerId: string,
  input: CreateInvitationInput,
) {
  // تراکنش: یا همه‌ی تغییرها انجام می‌شود یا هیچ‌کدام
  return prisma.$transaction(async (tx) => {
    const contact = await tx.contact.findFirst({
      where: { id: input.contactId, ownerId, deletedAt: null },
    });
    if (!contact) throw new HttpError(404, "پیدا نشد");
    if (contact.status === "JOINED")
      throw new HttpError(400, "این شخص عضو تیم است");

    const pending = await tx.invitation.findFirst({
      where: {
        contactId: contact.id,
        ownerId,
        result: "PENDING",
        deletedAt: null,
      },
    });
    if (pending) throw new HttpError(409, "برای این فرد دعوت باز وجود دارد");

    // هر دور سورت دو نفر است
    const previous = await tx.invitation.count({
      where: { ownerId, deletedAt: null },
    });
    const round = Math.floor(previous / 2) + 1;

    await tx.contact.update({
      where: { id: contact.id },
      data: { status: "INVITED" },
    });

    return tx.invitation.create({
      data: { id: input.id, ownerId, contactId: contact.id, round },
    });
  });
}

export function setResult(
  ownerId: string,
  id: string,
  { result }: SetResultInput,
) {
  return prisma.$transaction(async (tx) => {
    const invitation = await tx.invitation.findFirst({
      where: { id, ownerId, deletedAt: null },
    });
    if (!invitation) throw new HttpError(404, "پیدا نشد");

    if (result === "DECLINED") {
      await tx.contact.update({
        where: { id: invitation.contactId },
        data: { status: "NOT_NOW" },
      });
    }

    return tx.invitation.update({ where: { id }, data: { result } });
  });
}
