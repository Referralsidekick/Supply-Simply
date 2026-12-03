import { describe, expect, it } from "vitest";
import type { MessageOutboxRecord } from "./outbox";

describe("message outbox types", () => {
  it("supports a demo-captured smoke record shape", () => {
    const record: MessageOutboxRecord = {
      id: "msg_smoke",
      tenantId: "landscapers-depot",
      channel: "sms",
      to: "+16155531111",
      templateKey: "quote_confirmation",
      body: "Your Landscaper's Depot quote is ready.",
      status: "demo_captured",
      dedupeKey: "quote_confirmation:order_smoke",
      createdAt: new Date(0).toISOString(),
    };

    expect(record.status).toBe("demo_captured");
    expect(record.dedupeKey).toContain("quote_confirmation");
  });
});
