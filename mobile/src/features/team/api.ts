import { api } from "@/api/client";

export type Member = { id: string; fullName: string; sponsorId: string; isLeader: boolean; depth: number };

export type MemberStats = {
  fullName: string;
  joinedAt: string;
  contacts: number;
  invitations: number;
  presentations: number;
  followUps: number;
  trainingsDone: number;
  trainingsTotal: number;
  lastActivity: string | null;
};

export type MyTask = {
  id: string;
  title: string;
  description: string | null;
  dueAt: string | null;
  creatorName: string;
  doneAt: string | null;
};

export type TeamTask = {
  id: string;
  title: string;
  description: string | null;
  dueAt: string | null;
  assignees: { userId: string; fullName: string; doneAt: string | null }[];
};

export type NewTask = { title: string; description?: string; dueAt?: string; memberIds: string[] };

export const getTree = () => api<Member[]>("/team/tree");
export const getMemberStats = (id: string) => api<MemberStats>(`/team/members/${id}/stats`);

export const getMyTasks = () => api<MyTask[]>("/tasks");
export const setTaskDone = (id: string, done: boolean) =>
  api<void>(`/tasks/${id}/done`, { method: done ? "PUT" : "DELETE" });

export const getTeamTasks = () => api<TeamTask[]>("/team/tasks");
export const createTask = (task: NewTask) =>
  api("/team/tasks", { method: "POST", body: JSON.stringify(task) });
export const removeTask = (id: string) => api<void>(`/team/tasks/${id}`, { method: "DELETE" });
