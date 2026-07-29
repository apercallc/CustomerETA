import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@sentry/nextjs", () => ({
  captureException: vi.fn(),
}));

import * as Sentry from "@sentry/nextjs";
import { captureServerError } from "@/lib/sentry";

describe("captureServerError", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("forwards the error and context to Sentry.captureException", () => {
    const err = new Error("boom");
    captureServerError(err, { route: "/api/health" });
    expect(Sentry.captureException).toHaveBeenCalledWith(err, {
      extra: { route: "/api/health" },
    });
  });

  it("works with no context", () => {
    const err = new Error("boom");
    captureServerError(err);
    expect(Sentry.captureException).toHaveBeenCalledWith(err, { extra: {} });
  });
});
