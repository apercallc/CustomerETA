import { describe, it, expect } from "vitest";
import { registerSchema, loginSchema } from "@/lib/validation/auth.schema";
import { parseBody } from "@/lib/validation/parse";

describe("auth validation schemas", () => {
  it("accepts a valid register payload", () => {
    const result = parseBody(registerSchema, {
      email: "owner@example.com",
      password: "correct horse battery staple",
      businessName: "Acme HVAC",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid email", () => {
    const result = parseBody(registerSchema, {
      email: "not-an-email",
      password: "correct horse battery staple",
      businessName: "Acme HVAC",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a short password", () => {
    const result = parseBody(registerSchema, {
      email: "owner@example.com",
      password: "short",
      businessName: "Acme HVAC",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a missing business name", () => {
    const result = parseBody(registerSchema, {
      email: "owner@example.com",
      password: "correct horse battery staple",
      businessName: "",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a valid login payload", () => {
    const result = parseBody(loginSchema, {
      email: "owner@example.com",
      password: "anything",
    });
    expect(result.success).toBe(true);
  });
});
