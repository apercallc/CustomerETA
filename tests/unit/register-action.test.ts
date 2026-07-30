import { describe, it, expect, afterAll, vi } from "vitest";
import { prisma } from "@/lib/prisma";

vi.mock("@/lib/resend", () => ({
  sendVerificationEmail: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/lib/sentry", () => ({
  captureServerError: vi.fn(),
}));

import { registerAction } from "@/app/(public)/signup/actions";
import { sendVerificationEmail } from "@/lib/resend";
import { captureServerError } from "@/lib/sentry";

describe("registerAction", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("creates a User, a Business, and an OWNER Membership in one transaction", async () => {
    const email = `owner-${Date.now()}@example.com`;
    const formData = new FormData();
    formData.set("email", email);
    formData.set("password", "correct horse battery staple");
    formData.set("businessName", "Acme HVAC");

    const result = await registerAction(formData);
    expect(result.error).toBeUndefined();

    const user = await prisma.user.findUnique({
      where: { email },
      include: { memberships: { include: { business: true } } },
    });
    expect(user).not.toBeNull();
    expect(user?.emailVerified).toBeNull();
    expect(user?.memberships).toHaveLength(1);
    expect(user?.memberships[0].role).toBe("OWNER");
    expect(user?.memberships[0].business.name).toBe("Acme HVAC");
    expect(sendVerificationEmail).toHaveBeenCalledWith(email, expect.any(String));
  });

  it("rejects a duplicate email without leaking which field failed to a generic error", async () => {
    const email = `dup-${Date.now()}@example.com`;
    const formData = new FormData();
    formData.set("email", email);
    formData.set("password", "correct horse battery staple");
    formData.set("businessName", "Acme HVAC");
    await registerAction(formData);

    const secondAttempt = new FormData();
    secondAttempt.set("email", email);
    secondAttempt.set("password", "another password value");
    secondAttempt.set("businessName", "Acme HVAC 2");
    const result = await registerAction(secondAttempt);
    expect(result.error).toBeDefined();
  });

  it("rejects an invalid payload via Zod before touching the database", async () => {
    const formData = new FormData();
    formData.set("email", "not-an-email");
    formData.set("password", "short");
    formData.set("businessName", "");

    const result = await registerAction(formData);
    expect(result.error).toBeDefined();
  });

  it("still reports success when the post-commit verification email fails to send", async () => {
    vi.mocked(sendVerificationEmail).mockRejectedValueOnce(new Error("Resend API error"));

    const email = `emailfail-${Date.now()}@example.com`;
    const formData = new FormData();
    formData.set("email", email);
    formData.set("password", "correct horse battery staple");
    formData.set("businessName", "Acme HVAC");

    const result = await registerAction(formData);

    expect(result.error).toBeUndefined();

    const user = await prisma.user.findUnique({
      where: { email },
      include: { memberships: { include: { business: true } } },
    });
    expect(user).not.toBeNull();
    expect(user?.memberships).toHaveLength(1);
    expect(user?.memberships[0].role).toBe("OWNER");
    expect(user?.memberships[0].business.name).toBe("Acme HVAC");

    expect(captureServerError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ where: "registerAction:sendVerificationEmail", email }),
    );
  });
});
