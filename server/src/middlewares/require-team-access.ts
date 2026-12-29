import type { RequestHandler } from "express";

// بعد از requireAuth. فعلاً رایگان است و همه اجازه دارند.
// وقتی «اشتراک تیم» اضافه شد، شرطش فقط همین‌جا نوشته می‌شود.
export const requireTeamAccess: RequestHandler = (_req, _res, next) => {
  next();
};