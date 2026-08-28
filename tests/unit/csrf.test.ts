import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { assertSameOrigin, CsrfError } from "@/lib/csrf";

describe("assertSameOrigin", () => {
  const OLD_ENV = process.env.APP_URL;

  beforeEach(() => {
    process.env.APP_URL = "https://app.customereta.com";
  });

  afterEach(() => {
    process.env.APP_URL = OLD_ENV;
  });

  it("passes when Origin matches APP_URL", () => {
    const headers = new Headers({ origin: "https://app.customereta.com" });
    expect(() => assertSameOrigin(headers)).not.toThrow();
  });

  it("throws when Origin does not match APP_URL", () => {
    const headers = new Headers({ origin: "https://evil.example.com" });
    expect(() => assertSameOrigin(headers)).toThrow(CsrfError);
  });

  it("throws when Origin header is missing", () => {
    const headers = new Headers();
    expect(() => assertSameOrigin(headers)).toThrow(CsrfError);
  });
});
