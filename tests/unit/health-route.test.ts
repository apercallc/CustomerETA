import { describe, it, expect, vi, afterEach } from "vitest";
import { prisma } from "@/lib/prisma";
import { redis } from "@/lib/redis";
import { GET } from "@/app/api/health/route";

describe("GET /health", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 200 when DB and Redis are both reachable", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.status).toBe("ok");
  });

  it("returns 503 when the database check fails", async () => {
    vi.spyOn(prisma, "$queryRaw").mockRejectedValueOnce(new Error("db down"));
    const response = await GET();
    expect(response.status).toBe(503);
    const body = await response.json();
    expect(body.checks.database).toBe(false);
  });

  it("returns 503 when the redis check fails", async () => {
    vi.spyOn(redis, "ping").mockRejectedValueOnce(new Error("redis down"));
    const response = await GET();
    expect(response.status).toBe(503);
    const body = await response.json();
    expect(body.checks.redis).toBe(false);
  });
});
