import { prisma } from "../../lib/prisma.ts";
import { HttpError } from "../../lib/http-error.ts";
import { getDownline } from "../team/team.service.ts";
import type { CreateTaskInput } from "./tasks.schema.ts";

// ---------- سازنده‌ی وظیفه ----------

export async function create(creatorId: string, { memberIds, ...task }: CreateTaskInput) {
  const downline = new Set((await getDownline(creatorId)).map((m) => m.id));
  const ids = [...new Set(memberIds)]; // حذف تکراری‌ها
  if (!ids.every((id) => downline.has(id))) {
    throw new HttpError(403, "فقط برای زیرمجموعه‌ی خودتان می‌توانید وظیفه بسازید");
  }

  // وظیفه و گیرنده‌هایش با هم ساخته می‌شوند (یا هیچ‌کدام)
  const created = await prisma.teamTask.create({
    data: { ...task, creatorId, assignees: { create: ids.map((userId) => ({ userId })) } },
    select: { id: true },
  });
  return created;
}

export async function listCreated(creatorId: string) {
  const tasks = await prisma.teamTask.findMany({
    where: { creatorId, deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: { assignees: { include: { user: { select: { fullName: true } } } } },
  });

  return tasks.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    dueAt: t.dueAt,
    assignees: t.assignees.map((a) => ({
      userId: a.userId,
      fullName: a.user.fullName,
      doneAt: a.doneAt,
    })),
  }));
}

export async function remove(creatorId: string, id: string) {
  const { count } = await prisma.teamTask.updateMany({
    where: { id, creatorId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  if (count === 0) throw new HttpError(404, "وظیفه پیدا نشد");
}

// ---------- گیرنده‌ی وظیفه ----------

export async function listMine(userId: string) {
  const rows = await prisma.taskAssignee.findMany({
    where: { userId, task: { deletedAt: null } },
    orderBy: { task: { createdAt: "desc" } },
    include: { task: { include: { creator: { select: { fullName: true } } } } },
  });

  return rows.map(({ task, doneAt }) => ({
    id: task.id,
    title: task.title,
    description: task.description,
    dueAt: task.dueAt,
    creatorName: task.creator.fullName,
    doneAt,
  }));
}

export async function setDone(userId: string, taskId: string, done: boolean) {
  // شرط userId یعنی هر کس فقط تیک خودش را عوض می‌کند
  const { count } = await prisma.taskAssignee.updateMany({
    where: { taskId, userId, task: { deletedAt: null } },
    data: { doneAt: done ? new Date() : null },
  });
  if (count === 0) throw new HttpError(404, "وظیفه پیدا نشد");
}