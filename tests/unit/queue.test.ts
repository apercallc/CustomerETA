import { describe, it, expect, afterAll } from "vitest";
import { Worker, QueueEvents } from "bullmq";
import { redis } from "@/lib/redis";
import { smokeQueue, SMOKE_JOB_NAME } from "@/lib/queue";

describe("BullMQ smoke test", () => {
  afterAll(async () => {
    await smokeQueue.close();
    await redis.quit();
  });

  it("enqueues and processes a smoke-test job", async () => {
    const worker = new Worker(
      smokeQueue.name,
      async (job) => {
        return { received: job.data };
      },
      { connection: redis.duplicate() }
    );

    const queueEvents = new QueueEvents(smokeQueue.name, {
      connection: redis.duplicate(),
    });

    const job = await smokeQueue.add(SMOKE_JOB_NAME, { ping: "pong" }, {
      jobId: "smoke-test-phase1",
    });

    const result = await job.waitUntilFinished(queueEvents);

    expect(result).toEqual({ received: { ping: "pong" } });
    await worker.close();
    await queueEvents.close();
  }, 15000);
});
