import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getStore } from "@/lib/db";
import { processPayout } from "@/lib/stripe";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = await getStore();
  const payouts = store.payouts.filter((p) => p.org_id === session.user.orgId);
  return NextResponse.json({ payouts });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "owner") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { payoutId } = z
      .object({ payoutId: z.string() })
      .parse(await req.json());
    const store = await getStore();
    const payout = store.payouts.find(
      (p) => p.id === payoutId && p.org_id === session.user.orgId,
    );
    if (!payout) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (payout.status === "paid") {
      return NextResponse.json({ payout, simulated: false });
    }

    const result = await processPayout(
      payout,
      process.env.STRIPE_CONNECT_ACCOUNT,
    );
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Payout failed" },
      { status: 400 },
    );
  }
}
