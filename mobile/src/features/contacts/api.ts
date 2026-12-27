import { api } from "@/api/client";

export const statusLabels = {
  LISTED: "در لیست",
  INVITED: "دعوت شده",
  PRESENTED: "پرزنت شده",
  FOLLOW_UP: "پیگیری",
  JOINED: "ورودی",
  NOT_NOW: "فعلاً نه",
  REJECTED: "رد کرده",
};

export type Contact = {
  id: string;
  fullName: string;
  phone: string | null;
  job: string | null;
  age: number | null;
  relation: string | null;
  closeness: number;
  status: keyof typeof statusLabels;
};

export type ContactInput = Omit<Contact, "id" | "status">;

export const getContacts = () => api<Contact[]>("/contacts");

export const saveContact = (input: ContactInput, id?: string) =>
  api<Contact>(id ? `/contacts/${id}` : "/contacts", {
    method: id ? "PATCH" : "POST",
    body: JSON.stringify(input),
  });

export const removeContact = (id: string) =>
  api<void>(`/contacts/${id}`, { method: "DELETE" });
