import { describe, it, expect, afterAll } from "vitest";
import { Worker } from "bullmq";
import { redis } from "@/lib/redis";
import { smokeQueue, SMOKE_JOB_NAME } from "@/lib/queue";

describe("BullMQ smoke test", () => {
  afterAll(async () => {
    await smokeQueue.close();
    await redis.quit();
  });

  it("enqueues and processes a smoke-test job", async () => {
    // Signal completion from inside the processor instead of
    // `job.waitUntilFinished(QueueEvents)`. On a fresh Redis instance there
    // is a race: if the worker finishes the job before the QueueEvents
    // stream is subscribed, the completion event is missed and
    // `waitUntilFinished` never resolves (15s timeout). A stale completed
    // job from a previous run with the same fixed jobId masked this
    // locally — `add` returned the old job and the promise resolved
    // instantly without the worker ever running. Signalling from the
    // processor is race-free and a unique jobId forces a real enqueue.
    let markProcessed!: (value: { received: unknown }) => void;
    const processed = new Promise<{ received: unknown }>((resolve) => {
      markProcessed = resolve;
    });

    const worker = new Worker(
      smokeQueue.name,
      async (job) => {
        const result = { received: job.data };
        markProcessed(result);
        return result;
      },
      { connection: redis.duplicate() }
    );

    // Wait until the worker is actually polling before enqueueing, so the
    // job isn't added before the worker can receive it.
    await new Promise<void>((resolve, reject) => {
      worker.once("ready", () => resolve());
      worker.once("error", (err) => reject(err));
    });

    await smokeQueue.add(
      SMOKE_JOB_NAME,
      { ping: "pong" },
      { jobId: `smoke-test-${Date.now()}` }
    );

    const result = await processed;
    expect(result).toEqual({ received: { ping: "pong" } });

    await worker.close();
  }, 30000);
});