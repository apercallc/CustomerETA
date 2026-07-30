import { Queue } from "bullmq";
import { redis } from "@/lib/redis";

export const SMOKE_JOB_NAME = "smoke-test";

export const smokeQueue = new Queue("phase1-smoke", {
  connection: redis.duplicate(),
});
