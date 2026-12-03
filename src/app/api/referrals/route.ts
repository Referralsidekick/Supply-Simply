import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  findToken,
  getStore,
  insertPayout,
  insertReferral,
} from "@/lib/db";
import { uid } from "@/lib/utils";

const schema = z.object({
  referredName: z.string().min(2),
  referredPhone: z.string().min(7),
  referredEmail: z.string().email().optional().or(z.literal("")),
  referrerCustomerId: z.string().optional(),
  techId: z.string().optional(),
  source: z.enum(["web", "sms", "share"]).default("web"),
  token: z.string().optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = await getStore();
  const referrals = store.referrals.filter(
    (r) => r.org_id === session.user.orgId,
  );
  return NextResponse.json({ referrals });
}

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const session = await auth();
    let orgId = session?.user.orgId;
    let referrerCustomerId = body.referrerCustomerId ?? null;
    let techId = body.techId || null;

    if (body.token) {
      const token = await findToken(body.token);
      if (!token) {
        return NextResponse.json({ error: "Invalid token" }, { status: 404 });
      }
      orgId = token.org_id;
      referrerCustomerId = token.customer_id;
      techId = token.tech_id;
    }

    if (!orgId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session?.user.role === "customer" && !body.token) {
      const store = await getStore();
      const customer = store.customers.find(
        (c) => c.user_id === session.user.id,
      );
      referrerCustomerId = customer?.id ?? null;
    }

    const now = new Date().toISOString();
    const referral = await insertReferral({
      id: uid("ref"),
      org_id: orgId,
      referrer_customer_id: referrerCustomerId,
      tech_id: techId,
      referred_name: body.referredName,
      referred_phone: body.referredPhone,
      referred_email: body.referredEmail || null,
      status: "new",
      source: body.source,
      ticket_cents: null,
      notes: null,
      created_at: now,
      updated_at: now,
    });

    const store = await getStore();
    const org = store.organizations.find((o) => o.id === orgId);
    if (org && referrerCustomerId) {
      await insertPayout({
        id: uid("pay"),
        org_id: orgId,
        referral_id: referral.id,
        customer_id: referrerCustomerId,
        tech_id: null,
        amount_cents: org.reward_amount_cents,
        type: "customer_reward",
        status: "pending",
        stripe_transfer_id: null,
        created_at: now,
        paid_at: null,
      });
    }

    return NextResponse.json({ referral });
  } catch (error) {
    const message =
      error instanceof z.ZodError
        ? error.issues[0]?.message
        : error instanceof Error
          ? error.message
          : "Failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role === "customer") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = z
    .object({
      id: z.string(),
      status: z
        .enum(["new", "contacted", "scheduled", "won", "lost", "paid"])
        .optional(),
      ticketCents: z.number().int().nonnegative().optional(),
      techId: z.string().nullable().optional(),
      notes: z.string().optional(),
    })
    .parse(await req.json());

  const { updateReferral } = await import("@/lib/db");
  const referral = await updateReferral(body.id, {
    status: body.status,
    ticket_cents: body.ticketCents,
    tech_id: body.techId === undefined ? undefined : body.techId,
    notes: body.notes,
  });

  return NextResponse.json({ referral });
}
