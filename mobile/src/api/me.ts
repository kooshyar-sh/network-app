import { api } from "./client";

export type Me = { fullName: string; phone: string; inviteCode: string };

export const getMe = () => api<Me>("/auth/me");
