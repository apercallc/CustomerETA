"use server";

import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { parseBody } from "@/lib/validation/parse";
import { registerSchema } from "@/lib/validation/auth.schema";
import { sendVerificationEmail } from "@/lib/resend";
import { captureServerError } from "@/lib/sentry";
import logger from "@/lib/logger";

export async function registerAction(formData: FormData): Promise<{ error?: string }> {
  const parsed = parseBody(registerSchema, {
    email: formData.get("email"),
    password: formData.get("password"),
    businessName: formData.get("businessName"),
  });

  if (!parsed.success) {
    return { error: parsed.issues[0]?.message ?? "Invalid input" };
  }

  const { email, password, businessName } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Unable to create account with these details" };
  }

  const passwordHash = await hashPassword(password);
  const verificationToken = randomBytes(32).toString("hex");

  try {
    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { email, passwordHash },
      });
      const business = await tx.business.create({
        data: { name: businessName, timezone: "America/Chicago" },
      });
      await tx.membership.create({
        data: { userId: user.id, businessId: business.id, role: "OWNER" },
      });
      await tx.verificationToken.create({
        data: {
          identifier: email,
          token: verificationToken,
          expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });
    });
  } catch (err) {
    captureServerError(err, { where: "registerAction", email });
    return { error: "Unable to create account. Please try again." };
  }

  try {
    await sendVerificationEmail(email, verificationToken);
  } catch (err) {
    // The account was already created and committed above — a failure to send
    // the verification email is not an account-creation failure. Fail loud
    // (Sentry + error log) but still report success to the user, since retrying
    // registration would only hit the duplicate-email branch and leave them stuck.
    captureServerError(err, { where: "registerAction:sendVerificationEmail", email });
    logger.error({ email }, "verification email failed to send after account creation");
  }

  logger.info({ email }, "user registered");
  return {};
}
