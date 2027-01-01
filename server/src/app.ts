import express from "express";
import { prisma } from "./lib/prisma.ts";
import { authRouter } from "./modules/auth/auth.routes.ts";
import { errorHandler } from "./middlewares/error-handler.ts";
import { contactsRouter } from "./modules/contacts/contacts.routes.ts";
import { invitationsRouter } from "./modules/invitations/invitations.routes.ts";
import { meetingsRouter } from "./modules/meetings/meetings.routes.ts";
import { followUpsRouter } from "./modules/followups/followups.routes.ts";
import { leaderRequestsRouter } from "./modules/leader-requests/leader-requests.routes.ts";
import cors from "cors";
import { adminRouter } from "./modules/admin/admin.routes.ts";
import { leaderContentRouter } from "./modules/leader-content/leader-content.routes.ts";
import { libraryRouter } from "./modules/library/library.routes.ts";
import { sponsorRouter } from "./modules/sponsor/sponsor.routes.ts";
import { teamRouter } from "./modules/team/team.routes.ts";
import { myTasksRouter, teamTasksRouter } from "./modules/tasks/tasks.routes.ts";
import { customersRouter, purchasesRouter } from "./modules/purchases/purchases.routes.ts";

export const app = express();

app.use(cors({ origin: "http://localhost:4200" }));
app.use(express.json());

app.get("/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true });
});


app.use("/auth", authRouter);
app.use("/contacts", contactsRouter);
app.use("/invitations", invitationsRouter);
app.use("/meetings", meetingsRouter);
app.use("/followups", followUpsRouter);
app.use("/leader-requests", leaderRequestsRouter);
app.use("/admin", adminRouter);
app.use("/leader", leaderContentRouter);
app.use("/library", libraryRouter);
app.use("/sponsor", sponsorRouter);
app.use("/team", teamRouter);
app.use("/team/tasks", teamTasksRouter);
app.use("/tasks", myTasksRouter);
app.use("/purchases", purchasesRouter);
app.use("/customers", customersRouter); 

app.use(errorHandler);