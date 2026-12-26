import { Prisma } from "../../generated/prisma/client.ts";
import { prisma } from "../../lib/prisma.ts";
import { HttpError } from "../../lib/http-error.ts";
import type { CreateContactInput, UpdateContactInput } from "./contacts.schema.ts";

export function listContacts(ownerId: string) {
  return prisma.contact.findMany({
    where: { ownerId, deletedAt: null },
    orderBy: [{ closeness: "desc" }, { createdAt: "asc" }],
  });
}

export async function createContact(ownerId: string, input: CreateContactInput) {
  try {
    return await prisma.contact.create({ data: { ...input, ownerId } });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new HttpError(409, "این مورد قبلاً ثبت شده است");
    }
    throw err;
  }
}

export async function updateContact(
  ownerId: string,
  id: string,
  input: UpdateContactInput,
) {
  const { count } = await prisma.contact.updateMany({
    where: { id, ownerId, deletedAt: null },
    data: input,
  });
  if (count === 0) throw new HttpError(404, "پیدا نشد");

  return prisma.contact.findUnique({ where: { id } });
}

export async function deleteContact(ownerId: string, id: string) {
  const { count } = await prisma.contact.updateMany({
    where: { id, ownerId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  if (count === 0) throw new HttpError(404, "پیدا نشد");
}