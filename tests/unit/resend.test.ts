import { describe, it, expect, vi, beforeEach } from "vitest";

const sendMock = vi.fn().mockResolvedValue({ data: { id: "test" }, error: null });

vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(function() {
    return { emails: { send: sendMock } };
  }),
}));

import { sendVerificationEmail, sendPasswordResetEmail } from "@/lib/resend";

describe("auth email senders", () => {
  beforeEach(() => {
    sendMock.mockClear();
    process.env.RESEND_FROM_EMAIL = "no-reply@customereta.com";
    process.env.APP_URL = "https://app.customereta.com";
  });

  it("sends a verification email with a link containing the token", async () => {
    await sendVerificationEmail("owner@example.com", "tok123");
    expect(sendMock).toHaveBeenCalledTimes(1);
    const call = sendMock.mock.calls[0][0];
    expect(call.to).toBe("owner@example.com");
    expect(call.html).toContain("tok123");
  });

  it("sends a password reset email with a link containing the token", async () => {
    await sendPasswordResetEmail("owner@example.com", "tok456");
    expect(sendMock).toHaveBeenCalledTimes(1);
    const call = sendMock.mock.calls[0][0];
    expect(call.to).toBe("owner@example.com");
    expect(call.html).toContain("tok456");
  });
});
