import express from "express";
import { prisma } from "./lib/prisma.ts";
import { authRouter } from "./modules/auth/auth.routes.ts";
import { errorHandler } from "./middlewares/error-handler.ts";
import { contactsRouter } from "./modules/contacts/contacts.routes.ts";
import { invitationsRouter } from "./modules/invitations/invitations.routes.ts";


export const app = express();
app.use(express.json());

app.get("/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true });
});


app.use("/auth", authRouter);
app.use("/contacts", contactsRouter);
app.use("/invitations", invitationsRouter);
app.use(errorHandler);