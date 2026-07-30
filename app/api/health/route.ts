import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { redis } from "@/lib/redis";
import { captureServerError } from "@/lib/sentry";

export async function GET(): Promise<NextResponse> {
  const checks = { database: false, redis: false };

  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.database = true;
  } catch (err) {
    captureServerError(err, { where: "health:database" });
  }

  try {
    await redis.ping();
    checks.redis = true;
  } catch (err) {
    captureServerError(err, { where: "health:redis" });
  }

  const healthy = checks.database && checks.redis;

  return NextResponse.json(
    { status: healthy ? "ok" : "unhealthy", checks },
    { status: healthy ? 200 : 503 }
  );
}
