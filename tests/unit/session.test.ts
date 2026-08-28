import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { createDatabaseSession, getSessionContext, deleteDatabaseSession } from "@/lib/session";

vi.mock("next/headers", () => ({
  cookies: vi.fn(),
}));

import { cookies } from "next/headers";

describe("session scoping", () => {
  let userId: string;
  let businessId: string;
  let otherBusinessId: string;

  beforeEach(async () => {
    const business = await prisma.business.create({
      data: { name: "Acme HVAC", timezone: "America/Chicago" },
    });
    businessId = business.id;

    const otherBusiness = await prisma.business.create({
      data: { name: "Other Co", timezone: "America/New_York" },
    });
    otherBusinessId = otherBusiness.id;

    const user = await prisma.user.create({
      data: { email: `test-${Date.now()}@example.com`, passwordHash: "hash" },
    });
    userId = user.id;

    await prisma.membership.create({
      data: { userId, businessId, role: "OWNER" },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("resolves session context for a valid session + membership", async () => {
    const { sessionToken } = await createDatabaseSession(userId, businessId);
    vi.mocked(cookies).mockResolvedValue({
      get: () => ({ value: sessionToken }),
    } as any);

    const ctx = await getSessionContext();
    expect(ctx).not.toBeNull();
    expect(ctx?.userId).toBe(userId);
    expect(ctx?.businessId).toBe(businessId);
    expect(ctx?.role).toBe("OWNER");
  });

  it("returns null when no session cookie is present", async () => {
    vi.mocked(cookies).mockResolvedValue({
      get: () => undefined,
    } as any);

    const ctx = await getSessionContext();
    expect(ctx).toBeNull();
  });

  it("returns null when the session's activeBusinessId has no matching membership (revoked/mismatched)", async () => {
    const { sessionToken } = await createDatabaseSession(userId, otherBusinessId);
    vi.mocked(cookies).mockResolvedValue({
      get: () => ({ value: sessionToken }),
    } as any);

    const ctx = await getSessionContext();
    expect(ctx).toBeNull();
  });

  it("returns null and cleans up an expired session", async () => {
    const { sessionToken } = await createDatabaseSession(userId, businessId);
    await prisma.session.update({
      where: { sessionToken },
      data: { expires: new Date(Date.now() - 1000) },
    });
    vi.mocked(cookies).mockResolvedValue({
      get: () => ({ value: sessionToken }),
    } as any);

    const ctx = await getSessionContext();
    expect(ctx).toBeNull();
    const stillThere = await prisma.session.findUnique({ where: { sessionToken } });
    expect(stillThere).toBeNull();
  });

  it("deleteDatabaseSession removes the session row", async () => {
    const { sessionToken } = await createDatabaseSession(userId, businessId);
    await deleteDatabaseSession(sessionToken);
    const found = await prisma.session.findUnique({ where: { sessionToken } });
    expect(found).toBeNull();
  });
});
