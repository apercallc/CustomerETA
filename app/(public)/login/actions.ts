"use server";

import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { parseBody } from "@/lib/validation/parse";
import { loginSchema } from "@/lib/validation/auth.schema";
import { createDatabaseSession, getSessionCookieName } from "@/lib/session";
import { captureServerError } from "@/lib/sentry";
import logger from "@/lib/logger";

const GENERIC_ERROR = "Invalid email or password";

export async function loginAction(formData: FormData): Promise<{ error?: string }> {
  const parsed = parseBody(loginSchema, {
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: GENERIC_ERROR };
  }

  const { email, password } = parsed.data;

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { memberships: true },
    });

    if (!user) {
      return { error: GENERIC_ERROR };
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return { error: GENERIC_ERROR };
    }

    const firstMembership = user.memberships[0];
    if (!firstMembership) {
      return { error: "No business is associated with this account" };
    }

    const { sessionToken, expires } = await createDatabaseSession(
      user.id,
      firstMembership.businessId
    );

    const cookieStore = await cookies();
    cookieStore.set(getSessionCookieName(), sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      expires,
      path: "/",
    });

    logger.info({ userId: user.id }, "user logged in");
    return {};
  } catch (err) {
    captureServerError(err, { where: "loginAction", email });
    return { error: "Something went wrong. Please try again." };
  }
}
