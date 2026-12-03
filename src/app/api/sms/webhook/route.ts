import { NextResponse } from "next/server";
import {
  getStore,
  insertMessage,
  insertPayout,
  insertReferral,
} from "@/lib/db";
import { uid } from "@/lib/utils";

function parseReferralReply(body: string) {
  const phoneMatch = body.match(
    /(\+?\d[\d\s().-]{8,}\d)/,
  );
  if (!phoneMatch) return null;
  const phone = phoneMatch[1].replace(/[^\d+]/g, "");
  const before = body.slice(0, phoneMatch.index).trim();
  const nameGuess =
    before
      .replace(/^(my|our)\s+/i, "")
      .replace(/\b(brother-in-law|sister|friend|neighbor|cousin|client)\b/gi, " ")
      .replace(/[^a-zA-Z\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim() || "Referral lead";
  const referredName = nameGuess.split(" ").slice(-2).join(" ") || nameGuess;
  return { referredName, phone };
}

export async function POST(req: Request) {
  const contentType = req.headers.get("content-type") || "";
  let from = "";
  let body = "";

  if (contentType.includes("application/x-www-form-urlencoded")) {
    const form = await req.formData();
    from = String(form.get("From") || "");
    body = String(form.get("Body") || "");
  } else {
    const json = await req.json().catch(() => ({}));
    from = String(json.From || json.from || "");
    body = String(json.Body || json.body || "");
  }

  const store = await getStore();
  const normalized = from.replace(/\D/g, "");
  const customer = store.customers.find((c) =>
    c.phone.replace(/\D/g, "").endsWith(normalized.slice(-10)),
  );

  if (!customer) {
    return new NextResponse(
      `<Response><Message>Thanks — please use the referral link from your tech.</Message></Response>`,
      { headers: { "Content-Type": "text/xml" } },
    );
  }

  const now = new Date().toISOString();
  await insertMessage({
    id: uid("msg"),
    org_id: customer.org_id,
    customer_id: customer.id,
    campaign_id: null,
    direction: "inbound",
    body,
    twilio_sid: null,
    status: "received",
    created_at: now,
  });

  const parsed = parseReferralReply(body);
  if (parsed) {
    const org = store.organizations.find((o) => o.id === customer.org_id);
    const referral = await insertReferral({
      id: uid("ref"),
      org_id: customer.org_id,
      referrer_customer_id: customer.id,
      tech_id: null,
      referred_name: parsed.referredName,
      referred_phone: parsed.phone,
      referred_email: null,
      status: "new",
      source: "sms",
      ticket_cents: null,
      notes: `Parsed from SMS: ${body}`,
      created_at: now,
      updated_at: now,
    });

    if (org) {
      await insertPayout({
        id: uid("pay"),
        org_id: org.id,
        referral_id: referral.id,
        customer_id: customer.id,
        tech_id: null,
        amount_cents: org.reward_amount_cents,
        type: "customer_reward",
        status: "pending",
        stripe_transfer_id: null,
        created_at: now,
        paid_at: null,
      });
    }

    return new NextResponse(
      `<Response><Message>Got it — we logged ${parsed.referredName}. Thanks for the referral!</Message></Response>`,
      { headers: { "Content-Type": "text/xml" } },
    );
  }

  return new NextResponse(
    `<Response><Message>Reply with their name and number (example: Greg 775-555-0247) and we'll take it from there.</Message></Response>`,
    { headers: { "Content-Type": "text/xml" } },
  );
}
