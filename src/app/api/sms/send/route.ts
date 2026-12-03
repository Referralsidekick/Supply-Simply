import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getStore } from "@/lib/db";
import { buildReferralAskMessage, sendSms } from "@/lib/sms";
import { tradeLabel } from "@/lib/utils";

const schema = z.object({
  customerId: z.string(),
  kind: z.enum(["referral_ask", "custom"]).default("referral_ask"),
  body: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role === "customer") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = schema.parse(await req.json());
    const store = await getStore();
    const org = store.organizations.find((o) => o.id === session.user.orgId);
    const customer = store.customers.find(
      (c) => c.id === body.customerId && c.org_id === session.user.orgId,
    );
    if (!org || !customer) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const firstName = customer.name.split(" ")[0] ?? customer.name;
    const appUrl = process.env.AUTH_URL || process.env.NEXTAUTH_URL || "";
    const token = store.referral_tokens.find(
      (t) => t.customer_id === customer.id,
    );
    const link =
      appUrl && token ? `${appUrl.replace(/\/$/, "")}/r/${token.token}` : undefined;

    const text =
      body.kind === "custom" && body.body
        ? body.body
        : buildReferralAskMessage({
            customerFirstName: firstName,
            companyName: org.name,
            rewardDollars: Math.round(org.reward_amount_cents / 100),
            tradeHint: tradeLabel(org.trade).toLowerCase(),
            referralLink: link,
          });

    const result = await sendSms({
      orgId: org.id,
      to: customer.phone,
      body: text,
      customerId: customer.id,
      campaignId: store.campaigns.find(
        (c) => c.org_id === org.id && c.type === "referral_ask",
      )?.id,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to send SMS",
      },
      { status: 400 },
    );
  }
}
