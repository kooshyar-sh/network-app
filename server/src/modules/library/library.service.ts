import { prisma } from "../../lib/prisma.ts";
import { HttpError } from "../../lib/http-error.ts";

const MAX_DEPTH = 50;

// زنجیره‌ی sponsorId را بالا می‌رویم و لیدرهای بالادست را برمی‌گردانیم (نزدیک‌ترین اول)
async function getUplineLeaders(userId: string) {
  const leaders: { id: string; fullName: string }[] = [];
  const visited = new Set([userId]); // جلوگیری از حلقه‌ی بی‌پایان

  const me = await prisma.user.findUnique({ where: { id: userId }, select: { sponsorId: true } });
  let nextId = me?.sponsorId;

  while (nextId && !visited.has(nextId) && visited.size <= MAX_DEPTH) {
    visited.add(nextId);
    const user = await prisma.user.findUnique({
      where: { id: nextId },
      select: { id: true, fullName: true, isLeader: true, sponsorId: true },
    });
    if (!user) break;
    if (user.isLeader) leaders.push({ id: user.id, fullName: user.fullName });
    nextId = user.sponsorId;
  }
  return leaders;
}

export async function listTrainings(userId: string) {
  const leaders = await getUplineLeaders(userId);
  const trainings = await prisma.training.findMany({
    where: { authorId: { in: leaders.map((l) => l.id) }, deletedAt: null },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: { progress: { where: { userId } } }, // فقط تیک خود کاربر
  });

  // گروه‌بندی به ترتیب لیدرها
  return leaders.flatMap((leader) =>
    trainings
      .filter((t) => t.authorId === leader.id)
      .map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description,
        leaderName: leader.fullName,
        done: t.progress.length > 0,
      })),
  );
}

export async function listObjections(userId: string) {
  const leaders = await getUplineLeaders(userId);
  const objections = await prisma.objection.findMany({
    where: { authorId: { in: leaders.map((l) => l.id) }, deletedAt: null },
    orderBy: { createdAt: "asc" },
  });

  return leaders.flatMap((leader) =>
    objections
      .filter((o) => o.authorId === leader.id)
      .map((o) => ({ id: o.id, question: o.question, answer: o.answer, leaderName: leader.fullName })),
  );
}

// کاربر فقط آموزشی را می‌تواند تیک بزند که اجازه‌ی دیدنش را دارد
export async function markDone(userId: string, trainingId: string) {
  const leaders = await getUplineLeaders(userId);
  const training = await prisma.training.findFirst({
    where: { id: trainingId, authorId: { in: leaders.map((l) => l.id) }, deletedAt: null },
  });
  if (!training) throw new HttpError(404, "آموزش پیدا نشد");

  await prisma.trainingProgress.upsert({
    where: { userId_trainingId: { userId, trainingId } },
    create: { userId, trainingId },
    update: {},
  });
}

export async function unmarkDone(userId: string, trainingId: string) {
  await prisma.trainingProgress.deleteMany({ where: { userId, trainingId } });
}