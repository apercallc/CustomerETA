import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { captureServerError } from "@/lib/sentry";
import type { Role } from "@prisma/client";

const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export function getSessionCookieName(): string {
  return process.env.NODE_ENV === "production"
    ? "__Secure-authjs.session-token"
    : "authjs.session-token";
}

export async function createDatabaseSession(
  userId: string,
  activeBusinessId: string
): Promise<{ sessionToken: string; expires: Date }> {
  const sessionToken = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_MAX_AGE_MS);

  await prisma.session.create({
    data: { sessionToken, userId, activeBusinessId, expires },
  });

  return { sessionToken, expires };
}

export async function deleteDatabaseSession(sessionToken: string): Promise<void> {
  await prisma.session.deleteMany({ where: { sessionToken } });
}

export interface SessionContext {
  userId: string;
  businessId: string;
  role: Role;
}

export async function getSessionContext(): Promise<SessionContext | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(getSessionCookieName());
  if (!cookie?.value) return null;

  try {
    const session = await prisma.session.findUnique({
      where: { sessionToken: cookie.value },
    });

    if (!session || !session.activeBusinessId) return null;

    if (session.expires < new Date()) {
      await deleteDatabaseSession(cookie.value);
      return null;
    }

    const membership = await prisma.membership.findUnique({
      where: {
        userId_businessId: {
          userId: session.userId,
          businessId: session.activeBusinessId,
        },
      },
    });

    if (!membership) return null;

    return {
      userId: session.userId,
      businessId: session.activeBusinessId,
      role: membership.role,
    };
  } catch (err) {
    captureServerError(err, { where: "getSessionContext" });
    throw err;
  }
}
