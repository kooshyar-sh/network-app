import { api } from "./client";

export type Me = { fullName: string; phone: string; inviteCode: string; isLeader: boolean };

export const getMe = () => api<Me>("/auth/me");
