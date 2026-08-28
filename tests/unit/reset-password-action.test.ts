import { describe, it, expect, afterAll, vi } from "vitest";
import { createHash, randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";

vi.mock("@/lib/resend", () => ({
  sendPasswordResetEmail: vi.fn().mockResolvedValue(undefined),
}));

import {
  requestPasswordResetAction,
  resetPasswordAction,
} from "@/app/(public)/reset-password/actions";
import { sendPasswordResetEmail } from "@/lib/resend";

describe("password reset flow", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("creates a single-use token and emails it on request", async () => {
    const email = `reset-${Date.now()}@example.com`;
    await prisma.user.create({
      data: { email, passwordHash: await hashPassword("original password value") },
    });

    const formData = new FormData();
    formData.set("email", email);
    await requestPasswordResetAction(formData);

    expect(sendPasswordResetEmail).toHaveBeenCalledWith(email, expect.any(String));
  });

  it("does not reveal whether an email exists", async () => {
    const formData = new FormData();
    formData.set("email", "nobody-here@example.com");
    const result = await requestPasswordResetAction(formData);
    expect(result.message).toMatch(/if an account exists/i);
  });

  it("resets the password with a valid token and invalidates it after use", async () => {
    const email = `reset2-${Date.now()}@example.com`;
    const user = await prisma.user.create({
      data: { email, passwordHash: await hashPassword("original password value") },
    });

    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(rawToken).digest("hex");
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expires: new Date(Date.now() + 60 * 60 * 1000),
      },
    });

    const formData = new FormData();
    formData.set("token", rawToken);
    formData.set("password", "brand new password value");
    const result = await resetPasswordAction(formData);
    expect(result.error).toBeUndefined();

    const updated = await prisma.user.findUnique({ where: { id: user.id } });
    expect(await verifyPassword("brand new password value", updated!.passwordHash)).toBe(true);

    const secondAttempt = new FormData();
    secondAttempt.set("token", rawToken);
    secondAttempt.set("password", "another password value");
    const secondResult = await resetPasswordAction(secondAttempt);
    expect(secondResult.error).toBeDefined();
  });

  it("rejects an expired token", async () => {
    const email = `reset3-${Date.now()}@example.com`;
    const user = await prisma.user.create({
      data: { email, passwordHash: await hashPassword("original password value") },
    });
    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(rawToken).digest("hex");
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expires: new Date(Date.now() - 1000),
      },
    });

    const formData = new FormData();
    formData.set("token", rawToken);
    formData.set("password", "yet another password");
    const result = await resetPasswordAction(formData);
    expect(result.error).toBeDefined();
  });

  it("invalidates all existing sessions for the user on successful reset", async () => {
    const email = `reset4-${Date.now()}@example.com`;
    const user = await prisma.user.create({
      data: { email, passwordHash: await hashPassword("original password value") },
    });
    await prisma.session.create({
      data: {
        sessionToken: randomBytes(16).toString("hex"),
        userId: user.id,
        expires: new Date(Date.now() + 1000 * 60 * 60),
      },
    });

    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(rawToken).digest("hex");
    await prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expires: new Date(Date.now() + 60 * 60 * 1000) },
    });

    const formData = new FormData();
    formData.set("token", rawToken);
    formData.set("password", "final password value here");
    await resetPasswordAction(formData);

    const remainingSessions = await prisma.session.findMany({ where: { userId: user.id } });
    expect(remainingSessions).toHaveLength(0);
  });
});
