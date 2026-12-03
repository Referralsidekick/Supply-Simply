import twilio from "twilio";
import { insertMessage } from "./db";
import { uid } from "./utils";

export function twilioConfigured() {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_FROM_NUMBER,
  );
}

function client() {
  return twilio(
    process.env.TWILIO_ACCOUNT_SID!,
    process.env.TWILIO_AUTH_TOKEN!,
  );
}

export async function sendSms(opts: {
  orgId: string;
  to: string;
  body: string;
  customerId?: string | null;
  campaignId?: string | null;
}) {
  let twilioSid: string | null = null;
  let status = "simulated";

  if (twilioConfigured()) {
    const result = await client().messages.create({
      to: opts.to,
      from: process.env.TWILIO_FROM_NUMBER!,
      body: opts.body,
    });
    twilioSid = result.sid;
    status = result.status;
  }

  const message = await insertMessage({
    id: uid("msg"),
    org_id: opts.orgId,
    customer_id: opts.customerId ?? null,
    campaign_id: opts.campaignId ?? null,
    direction: "outbound",
    body: opts.body,
    twilio_sid: twilioSid,
    status,
    created_at: new Date().toISOString(),
  });

  return { message, simulated: !twilioConfigured() };
}

export function buildReferralAskMessage(opts: {
  customerFirstName: string;
  companyName: string;
  rewardDollars: number;
  tradeHint: string;
  referralLink?: string;
}) {
  const base = `Hi ${opts.customerFirstName}, it's the team at ${opts.companyName}. If you know anyone dealing with ${opts.tradeHint}, reply with their name & number — we'll send you $${opts.rewardDollars} as a thank-you when they get serviced.`;
  if (opts.referralLink) {
    return `${base}\n\nOr refer in one tap: ${opts.referralLink}`;
  }
  return base;
}
