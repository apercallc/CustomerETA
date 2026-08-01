import { describe, it, expect, afterAll, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";

const { setCookieMock } = vi.hoisted(() => ({ setCookieMock: vi.fn() }));
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({ set: setCookieMock }),
}));

import { loginAction } from "@/app/(public)/login/actions";

describe("loginAction", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("creates a database session and sets the session cookie for a verified user", async () => {
    const email = `login-${Date.now()}@example.com`;
    const passwordHash = await hashPassword("correct horse battery staple");
    const business = await prisma.business.create({
      data: { name: "Acme HVAC", timezone: "America/Chicago" },
    });
    const user = await prisma.user.create({
      data: { email, passwordHash, emailVerified: new Date() },
    });
    await prisma.membership.create({
      data: { userId: user.id, businessId: business.id, role: "OWNER" },
    });

    const formData = new FormData();
    formData.set("email", email);
    formData.set("password", "correct horse battery staple");

    const result = await loginAction(formData);
    expect(result.error).toBeUndefined();
    expect(setCookieMock).toHaveBeenCalledTimes(1);

    const session = await prisma.session.findFirst({ where: { userId: user.id } });
    expect(session).not.toBeNull();
    expect(session?.activeBusinessId).toBe(business.id);
  });

  it("rejects an incorrect password without revealing whether the email exists", async () => {
    const email = `login-wrong-${Date.now()}@example.com`;
    const passwordHash = await hashPassword("correct horse battery staple");
    await prisma.user.create({ data: { email, passwordHash, emailVerified: new Date() } });

    const formData = new FormData();
    formData.set("email", email);
    formData.set("password", "totally wrong password");

    const result = await loginAction(formData);
    expect(result.error).toBe("Invalid email or password");
  });

  it("rejects login for an email that does not exist with the same generic message", async () => {
    const formData = new FormData();
    formData.set("email", "nobody@example.com");
    formData.set("password", "whatever password");

    const result = await loginAction(formData);
    expect(result.error).toBe("Invalid email or password");
  });
});
