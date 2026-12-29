import { prisma } from "../../lib/prisma.ts";
import { HttpError } from "../../lib/http-error.ts";
import { listTrainings } from "../library/library.service.ts";

const MAX_DEPTH = 50;

export type Member = {
  id: string;
  fullName: string;
  sponsorId: string;
  isLeader: boolean;
  createdAt: Date;
  depth: number; // ۱ یعنی زیرمجموعه‌ی مستقیم
};

// درخت را سطح به سطح می‌خوانیم: برای هر سطح فقط یک query
export async function getDownline(userId: string) {
  const members: Member[] = [];
  const visited = new Set([userId]); // جلوگیری از حلقه
  let parentIds = [userId];

  for (let depth = 1; depth <= MAX_DEPTH && parentIds.length > 0; depth++) {
    const users = await prisma.user.findMany({
      where: { sponsorId: { in: parentIds } },
      orderBy: { createdAt: "asc" },
      // فقط همین فیلدها؛ رمز و شماره هرگز خوانده نمی‌شوند
      select: {
        id: true,
        fullName: true,
        sponsorId: true,
        isLeader: true,
        createdAt: true,
      },
    });

    parentIds = [];
    for (const user of users) {
      if (visited.has(user.id)) continue;
      visited.add(user.id);
      parentIds.push(user.id);
      members.push({ ...user, sponsorId: user.sponsorId!, depth });
    }
  }
  return members;
}

// از عضو رو به بالا می‌رویم؛ اگر به من رسیدیم، زیرمجموعه‌ی من است
async function findInDownline(userId: string, memberId: string) {
  const select = { fullName: true, sponsorId: true, createdAt: true } as const;
  const member = await prisma.user.findUnique({
    where: { id: memberId },
    select,
  });

  const visited = new Set([memberId]);
  let nextId = member?.sponsorId;
  while (nextId && !visited.has(nextId)) {
    if (nextId === userId) return member!;
    visited.add(nextId);
    const parent = await prisma.user.findUnique({
      where: { id: nextId },
      select: { sponsorId: true },
    });
    nextId = parent?.sponsorId;
  }
  // عمداً 404 تا معلوم نشود چنین کاربری هست یا نه
  throw new HttpError(404, "عضو پیدا نشد");
}

// آخرین زمانی که عضو چیزی ثبت یا ویرایش کرده
async function getLastActivity(memberId: string) {
  const query = {
    where: { ownerId: memberId },
    orderBy: { updatedAt: "desc" },
    select: { updatedAt: true },
  } as const;

  const [contact, invitation, meeting, followUp, progress, task] =
    await Promise.all([
      prisma.contact.findFirst(query),
      prisma.invitation.findFirst(query),
      prisma.meeting.findFirst(query),
      prisma.followUp.findFirst(query),
      prisma.trainingProgress.findFirst({
        where: { userId: memberId },
        orderBy: { completedAt: "desc" },
        select: { completedAt: true },
      }),
      prisma.taskAssignee.findFirst({
        where: { userId: memberId, doneAt: { not: null } },
        orderBy: { doneAt: "desc" },
        select: { doneAt: true },
      }),
    ]);

  const times = [
    contact?.updatedAt,
    invitation?.updatedAt,
    meeting?.updatedAt,
    followUp?.updatedAt,
    progress?.completedAt,
    task?.doneAt,
  ].flatMap((date) => (date ? [date.getTime()] : []));

  return times.length ? new Date(Math.max(...times)) : null;
}

export async function getMemberStats(userId: string, memberId: string) {
  const member = await findInDownline(userId, memberId);
  const own = { ownerId: memberId, deletedAt: null };

  // فقط تعداد می‌گیریم؛ اسم و شماره‌ی افرادِ لیست خوانده نمی‌شود
  const [
    contacts,
    invitations,
    presentations,
    followUps,
    trainings,
    lastActivity,
  ] = await Promise.all([
    prisma.contact.count({ where: own }),
    prisma.invitation.count({ where: own }),
    prisma.meeting.count({
      // فقط جلسه‌هایی که واقعاً برگزار شده‌اند
      where: {
        ...own,
        result: { in: ["JOINED", "NEEDS_FOLLOW_UP", "REJECTED"] },
      },
    }),
    prisma.followUp.count({ where: { ...own, doneAt: { not: null } } }),
    listTrainings(memberId),
    getLastActivity(memberId),
  ]);

  return {
    fullName: member.fullName,
    joinedAt: member.createdAt,
    contacts,
    invitations,
    presentations,
    followUps,
    trainingsDone: trainings.filter((t) => t.done).length,
    trainingsTotal: trainings.length,
    lastActivity,
  };
}
