import { prisma } from "../../lib/prisma.ts";
import { HttpError } from "../../lib/http-error.ts";
import type {
  CreateObjectionInput,
  CreateTrainingInput,
  UpdateObjectionInput,
  UpdateTrainingInput,
} from "./leader-content.schema.ts";

// شرط authorId یعنی هر لیدر فقط محتوای خودش را می‌بیند و تغییر می‌دهد
const own = (authorId: string, id: string) => ({ id, authorId, deletedAt: null });

function ensureFound({ count }: { count: number }) {
  if (count === 0) throw new HttpError(404, "پیدا نشد");
}

// ---------- آموزش‌ها ----------

export function listTrainings(authorId: string) {
  return prisma.training.findMany({
    where: { authorId, deletedAt: null },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, title: true, description: true, sortOrder: true },
  });
}

export function createTraining(authorId: string, input: CreateTrainingInput) {
  return prisma.training.create({
    data: { ...input, authorId },
    select: { id: true, title: true, description: true, sortOrder: true },
  });
}

export async function updateTraining(authorId: string, id: string, input: UpdateTrainingInput) {
  ensureFound(await prisma.training.updateMany({ where: own(authorId, id), data: input }));
}

export async function removeTraining(authorId: string, id: string) {
  ensureFound(
    await prisma.training.updateMany({ where: own(authorId, id), data: { deletedAt: new Date() } }),
  );
}

// ---------- پاسخ به اعتراض‌ها ----------

export function listObjections(authorId: string) {
  return prisma.objection.findMany({
    where: { authorId, deletedAt: null },
    orderBy: { createdAt: "asc" },
    select: { id: true, question: true, answer: true },
  });
}

export function createObjection(authorId: string, input: CreateObjectionInput) {
  return prisma.objection.create({
    data: { ...input, authorId },
    select: { id: true, question: true, answer: true },
  });
}

export async function updateObjection(authorId: string, id: string, input: UpdateObjectionInput) {
  ensureFound(await prisma.objection.updateMany({ where: own(authorId, id), data: input }));
}

export async function removeObjection(authorId: string, id: string) {
  ensureFound(
    await prisma.objection.updateMany({ where: own(authorId, id), data: { deletedAt: new Date() } }),
  );
}