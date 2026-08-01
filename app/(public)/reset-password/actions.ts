"use server";

import { createHash, randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { parseBody } from "@/lib/validation/parse";
import { requestPasswordResetSchema, resetPasswordSchema } from "@/lib/validation/auth.schema";
import { sendPasswordResetEmail } from "@/lib/resend";
import { captureServerError } from "@/lib/sentry";
import logger from "@/lib/logger";

const GENERIC_MESSAGE = "If an account exists for that email, a reset link has been sent.";

export async function requestPasswordResetAction(
  formData: FormData
): Promise<{ message: string }> {
  const parsed = parseBody(requestPasswordResetSchema, { email: formData.get("email") });
  if (!parsed.success) {
    return { message: GENERIC_MESSAGE };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user) {
    return { message: GENERIC_MESSAGE };
  }

  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");

  try {
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expires: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    await sendPasswordResetEmail(user.email, rawToken);
  } catch (err) {
    captureServerError(err, { where: "requestPasswordResetAction", userId: user.id });
  }

  return { message: GENERIC_MESSAGE };
}

export async function resetPasswordAction(formData: FormData): Promise<{ error?: string }> {
  const parsed = parseBody(resetPasswordSchema, {
    token: formData.get("token"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.issues[0]?.message ?? "Invalid input" };
  }

  const { token, password } = parsed.data;
  const tokenHash = createHash("sha256").update(token).digest("hex");

  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
  if (!record || record.usedAt || record.expires < new Date()) {
    return { error: "This reset link is invalid or has expired." };
  }

  const passwordHash = await hashPassword(password);

  try {
    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
      prisma.passwordResetToken.update({
        where: { tokenHash },
        data: { usedAt: new Date() },
      }),
      prisma.session.deleteMany({ where: { userId: record.userId } }),
    ]);
    logger.info({ userId: record.userId }, "password reset completed");
    return {};
  } catch (err) {
    captureServerError(err, { where: "resetPasswordAction", userId: record.userId });
    return { error: "Something went wrong. Please try again." };
  }
}
