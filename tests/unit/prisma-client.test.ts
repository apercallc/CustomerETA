import { describe, it, expect, afterAll } from "vitest";
import { prisma } from "@/lib/prisma";

describe("prisma client", () => {
  it("connects and can create+delete a Business", async () => {
    const business = await prisma.business.create({
      data: { name: "Test Co", timezone: "America/Chicago" },
    });
    expect(business.id).toBeDefined();
    await prisma.business.delete({ where: { id: business.id } });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });
});