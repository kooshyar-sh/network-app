import { Prisma } from "../../generated/prisma/client.ts";
import { prisma } from "../../lib/prisma.ts";
import { HttpError } from "../../lib/http-error.ts";
import type {
  ContactGroup,
  CreateContactInput,
  UpdateContactInput,
} from "./contacts.schema.ts";
import {
  isRegular,
  markAsJoined,
  rescheduleRepurchase,
} from "../../lib/contact-rules.ts";

const groups: Record<NonNullable<ContactGroup>, Prisma.ContactWhereInput> = {
  business: { goal: "BUSINESS" },
  customer: { goal: "CUSTOMER", NOT: isRegular }, // هنوز خرید نکرده‌اند
  regular: isRegular,
};

export function listContacts(ownerId: string, group: ContactGroup) {
  return prisma.contact.findMany({
    where: { ownerId, deletedAt: null, ...(group ? groups[group] : {}) },
    orderBy: [{ closeness: "desc" }, { createdAt: "asc" }],
  });
}

export async function createContact(
  ownerId: string,
  input: CreateContactInput,
) {
  try {
    return await prisma.contact.create({ data: { ...input, ownerId } });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      throw new HttpError(409, "این مورد قبلاً ثبت شده است");
    }
    throw err;
  }
}

export function updateContact(
  ownerId: string,
  id: string,
  input: UpdateContactInput,
) {
  return prisma.$transaction(async (tx) => {
    const contact = await tx.contact.findFirst({
      where: { id, ownerId, deletedAt: null },
    });
    if (!contact) throw new HttpError(404, "پیدا نشد");

    const status = input.status ?? contact.status;
    const becomesJoined = status === "JOINED" && contact.status !== "JOINED";

    // کسی که از قبل عضو تیم است مشتری نمی‌شود
    if (
      status === "JOINED" &&
      !becomesJoined &&
      (input.goal === "CUSTOMER" || input.repurchaseDays)
    ) {
      throw new HttpError(400, "این شخص عضو تیم است و مشتری نمی‌شود");
    }

    await tx.contact.update({ where: { id }, data: input });
    if (becomesJoined) await markAsJoined(tx, id);
    // فقط وقتی دوره‌ی خرید واقعاً عوض شده
    else if (
      input.repurchaseDays !== undefined &&
      input.repurchaseDays !== contact.repurchaseDays
    ) {
      await rescheduleRepurchase(tx, id);
    }

    return tx.contact.findUnique({ where: { id } });
  });
}

export async function deleteContact(ownerId: string, id: string) {
  const { count } = await prisma.contact.updateMany({
    where: { id, ownerId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  if (count === 0) throw new HttpError(404, "پیدا نشد");
}
