import { api } from "@/api/client";

type Person = { fullName: string; phone: string | null };
type Base = { id: string; contactId: string; contact: Person };

export type Invitation = Base & {
  round: number;
  result: "PENDING" | "ACCEPTED" | "DECLINED" | "NO_ANSWER";
};
export type Meeting = Base & {
  scheduledAt: string;
  result: "PENDING" | "JOINED" | "NEEDS_FOLLOW_UP" | "REJECTED" | "NO_SHOW";
};
export type FollowUp = Base & { dueAt: string; scenario: string | null };

const send = (path: string, method: "POST" | "PATCH", body: object) =>
  api(path, { method, body: JSON.stringify(body) });

export const getInvitations = () => api<Invitation[]>("/invitations");
export const invite = (contactId: string) => send("/invitations", "POST", { contactId });
export const setInvitationResult = (id: string, result: Invitation["result"]) =>
  send(`/invitations/${id}`, "PATCH", { result });

export const getMeetings = () => api<Meeting[]>("/meetings");
export const createMeeting = (contactId: string, scheduledAt: string) =>
  send("/meetings", "POST", { contactId, scheduledAt });
export const setMeetingResult = (id: string, result: Meeting["result"]) =>
  send(`/meetings/${id}`, "PATCH", { result });

export const getFollowUps = () => api<FollowUp[]>("/followups");
export const createFollowUp = (contactId: string, dueAt: string, scenario: string) =>
  send("/followups", "POST", { contactId, dueAt, scenario });
export const completeFollowUp = (id: string) => send(`/followups/${id}`, "PATCH", { done: true });
