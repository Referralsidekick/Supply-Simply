/**
 * Message outbox types — the only "send" path for SMS/email.
 * demo_mode writes to the on-screen demo phone; live mode hits Twilio/Resend later.
 * Idempotent by dedupe_key once the worker exists.
 */

export type MessageChannel = "sms" | "email";

export type MessageOutboxStatus =
  | "pending"
  | "demo_captured"
  | "sent"
  | "failed";

export type MessageOutboxRecord = {
  id: string;
  tenantId: string;
  channel: MessageChannel;
  to: string;
  templateKey: string;
  body: string;
  status: MessageOutboxStatus;
  /** Unique per logical send so retries / double cron runs do not double-send. */
  dedupeKey: string;
  createdAt: string;
  sentAt?: string;
  error?: string;
};

export type EnqueueMessageInput = Omit<
  MessageOutboxRecord,
  "id" | "status" | "createdAt" | "sentAt" | "error"
>;
