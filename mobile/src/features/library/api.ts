import { api } from "@/api/client";

// محتوای لیدرهای بالادست
export type Training = { id: string; title: string; description: string; leaderName: string; done: boolean };
export type Objection = { id: string; question: string; answer: string; leaderName: string };

export const getTrainings = () => api<Training[]>("/library/trainings");
export const getObjections = () => api<Objection[]>("/library/objections");
export const setTrainingDone = (id: string, done: boolean) =>
  api<void>(`/library/trainings/${id}/done`, { method: done ? "PUT" : "DELETE" });

// محتوای خود لیدر
export type MyTraining = { id: string; title: string; description: string; sortOrder: number };
export type MyObjection = { id: string; question: string; answer: string };
export type ContentKind = "trainings" | "objections";

export const getMyTrainings = () => api<MyTraining[]>("/leader/trainings");
export const getMyObjections = () => api<MyObjection[]>("/leader/objections");

// اگر id داشته باشیم ویرایش است، وگرنه مورد جدید
export const saveContent = (kind: ContentKind, body: object, id?: string) =>
  api(`/leader/${kind}${id ? `/${id}` : ""}`, {
    method: id ? "PATCH" : "POST",
    body: JSON.stringify(body),
  });
export const removeContent = (kind: ContentKind, id: string) =>
  api<void>(`/leader/${kind}/${id}`, { method: "DELETE" });
