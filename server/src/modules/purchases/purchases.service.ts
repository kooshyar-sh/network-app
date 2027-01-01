import { prisma } from "../../lib/prisma.ts";
import { HttpError } from "../../lib/http-error.ts";
import { isRegular, rescheduleRepurchase } from "../../lib/contact-rules.ts";
import type { CreatePurchaseInput } from "./purchases.schema.ts";

const publicFields = { id: true, items: true, amount: true, purchasedAt: true } as const;

export function listPurchases(ownerId: string, contactId: string) {
  return prisma.purchase.findMany({
    where: { ownerId, contactId, deletedAt: null },
    orderBy: { purchasedAt: "desc" },
    select: publicFields,
  });
}

export function createPurchase(ownerId: string, { repurchaseDays, ...input }: CreatePurchaseInput) {
  return prisma.$transaction(async (tx) => {
    const contact = await tx.contact.findFirst({
      where: { id: input.contactId, ownerId, deletedAt: null },
    });
    if (!contact) throw new HttpError(404, "پیدا نشد");
    if (contact.status === "JOINED") {
      throw new HttpError(400, "این شخص عضو تیم است و مشتری نمی‌شود");
    }

    const purchase = await tx.purchase.create({ data: { ...input, ownerId }, select: publicFields });

    await tx.contact.update({
      where: { id: contact.id },
      // undefined یعنی دوره‌ی قبلی دست نخورد
      data: { status: "CUSTOMER", goal: "CUSTOMER", repurchaseDays },
    });
    await rescheduleRepurchase(tx, contact.id);

    return purchase;
  });
}

export function removePurchase(ownerId: string, id: string) {
  return prisma.$transaction(async (tx) => {
    const purchase = await tx.purchase.findFirst({ where: { id, ownerId, deletedAt: null } });
    if (!purchase) throw new HttpError(404, "پیدا نشد");

    await tx.purchase.update({ where: { id }, data: { deletedAt: new Date() } });
    await rescheduleRepurchase(tx, purchase.contactId);
  });
}

// مشتریان ثابت با خلاصه‌ی خریدها؛ نزدیک‌ترین پیگیری اول
export async function listCustomers(ownerId: string) {
  const contacts = await prisma.contact.findMany({
    where: { ownerId, deletedAt: null, ...isRegular },
    include: {
      purchases: {
        where: { deletedAt: null },
        orderBy: { purchasedAt: "desc" },
        select: { amount: true, purchasedAt: true },
      },
      followUps: {
        where: { doneAt: null, deletedAt: null },
        orderBy: { dueAt: "asc" },
        take: 1,
        select: { dueAt: true },
      },
    },
  });

  return contacts
    .map((c) => ({
      id: c.id,
      fullName: c.fullName,
      phone: c.phone,
      repurchaseDays: c.repurchaseDays,
      purchaseCount: c.purchases.length,
      totalAmount: c.purchases.reduce((sum, p) => sum + (p.amount ?? 0), 0),
      lastPurchaseAt: c.purchases[0]?.purchasedAt ?? null,
      nextFollowUpAt: c.followUps[0]?.dueAt ?? null,
    }))
    .sort((a, b) => (a.nextFollowUpAt?.getTime() ?? Infinity) - (b.nextFollowUpAt?.getTime() ?? Infinity));
}