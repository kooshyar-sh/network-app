import type { Prisma } from "../generated/prisma/client.ts";

// مشتری ثابت: خرید کرده و عضو تیم نیست
export const isRegular: Prisma.ContactWhereInput = {
  status: { not: "JOINED" },
  OR: [{ status: "CUSTOMER" }, { purchases: { some: { deletedAt: null } } }],
};

// پیگیری‌های خودکارِ خرید که هنوز انجام نشده‌اند حذف می‌شوند
async function removePendingRepurchase(tx: Prisma.TransactionClient, contactId: string) {
  await tx.followUp.updateMany({
    where: { contactId, isRepurchase: true, doneAt: null, deletedAt: null },
    data: { deletedAt: new Date() },
  });
}

// کسی که وارد تیم شد دیگر مشتری نیست؛ خریدهای قبلی به‌عنوان سابقه می‌مانند
export async function markAsJoined(tx: Prisma.TransactionClient, contactId: string) {
  await tx.contact.update({
    where: { id: contactId },
    data: { status: "JOINED", goal: "BUSINESS", repurchaseDays: null },
  });
  await removePendingRepurchase(tx, contactId);
}

// از روی آخرین خرید و دوره‌ی خرید، پیگیری بعدی را دوباره می‌سازد
export async function rescheduleRepurchase(tx: Prisma.TransactionClient, contactId: string) {
  await removePendingRepurchase(tx, contactId);

  const contact = await tx.contact.findUniqueOrThrow({ where: { id: contactId } });
  const last = await tx.purchase.findFirst({
    where: { contactId, deletedAt: null },
    orderBy: { purchasedAt: "desc" },
  });
  if (!last || !contact.repurchaseDays || contact.status === "JOINED") return;

  const dueAt = new Date(last.purchasedAt);
  dueAt.setUTCDate(dueAt.getUTCDate() + contact.repurchaseDays);
  dueAt.setUTCHours(6, 30, 0, 0); // ساعت ۱۰ صبح تهران

  await tx.followUp.create({
    data: {
      ownerId: contact.ownerId,
      contactId,
      dueAt,
      scenario: `وقت خرید بعدی: ${last.items}`,
      isRepurchase: true,
    },
  });
}