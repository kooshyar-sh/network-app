import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../lib/prisma.ts";
import { HttpError } from "../../lib/http-error.ts";
import type { LoginInput, RegisterInput } from "./auth.schema.ts";

function createToken(userId: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return jwt.sign({ sub: userId }, secret, { expiresIn: "30d" });
}

export async function register(input: RegisterInput) {
  const exists = await prisma.user.findUnique({ where: { phone: input.phone } });
  if (exists) throw new HttpError(409, "این شماره قبلاً ثبت شده است");

  // اگر کد معرف داده شده، بالاسری را پیدا کن
  let sponsorId: string | null = null;
  if (input.inviteCode) {
    const sponsor = await prisma.user.findUnique({
      where: { inviteCode: input.inviteCode },
    });
    if (!sponsor) throw new HttpError(400, "کد معرف اشتباه است");
    sponsorId = sponsor.id;
  }

  const user = await prisma.user.create({
    data: {
      fullName: input.fullName,
      phone: input.phone,
      passwordHash: await bcrypt.hash(input.password, 10),
      inviteCode: randomBytes(4).toString("hex").toUpperCase(),
      sponsorId,
    },
    omit: { passwordHash: true }, // هش رمز هرگز بیرون نرود
  });

  return { user, token: createToken(user.id) };
}

export async function login(input: LoginInput) {
  const found = await prisma.user.findUnique({ where: { phone: input.phone } });
  const valid = found && (await bcrypt.compare(input.password, found.passwordHash));
  if (!found || !valid) throw new HttpError(401, "شماره یا رمز اشتباه است");

  const { passwordHash, ...user } = found;
  return { user, token: createToken(user.id) };
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    omit: { passwordHash: true },
  });
  if (!user) throw new HttpError(404, "کاربر پیدا نشد");
  return user;
}