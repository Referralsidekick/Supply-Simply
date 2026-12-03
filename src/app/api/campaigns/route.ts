import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getStore, mutateStore } from "@/lib/db";
import { sendSms } from "@/lib/sms";
import { dbMode } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = await getStore();
  return NextResponse.json({
    campaigns: store.campaigns.filter((c) => c.org_id === session.user.orgId),
  });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "owner") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = z
      .object({
        campaignId: z.string(),
        customerId: z.string(),
      })
      .parse(await req.json());

    const store = await getStore();
    const campaign = store.campaigns.find(
      (c) => c.id === body.campaignId && c.org_id === session.user.orgId,
    );
    const customer = store.customers.find(
      (c) => c.id === body.customerId && c.org_id === session.user.orgId,
    );
    const org = store.organizations.find((o) => o.id === session.user.orgId);
    if (!campaign || !customer || !org) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const firstName = customer.name.split(" ")[0] ?? customer.name;
    const text = campaign.message_template.replaceAll(
      "{{first_name}}",
      firstName,
    );

    const result = await sendSms({
      orgId: org.id,
      to: customer.phone,
      body: text,
      customerId: customer.id,
      campaignId: campaign.id,
    });

    if (dbMode() === "memory") {
      await mutateStore((s) => {
        const c = s.campaigns.find((x) => x.id === campaign.id);
        if (c) c.sent_count += 1;
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Campaign send failed",
      },
      { status: 400 },
    );
  }
}
