import Stripe from "stripe";
import { updatePayout } from "./db";
import type { Payout } from "./types";

export function stripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

function stripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2026-11-18.endive",
  });
}

export async function processPayout(payout: Payout, destination?: string) {
  if (!stripeConfigured()) {
    const updated = await updatePayout(payout.id, {
      status: "paid",
      stripe_transfer_id: `sim_${payout.id}`,
      paid_at: new Date().toISOString(),
    });
    return { payout: updated, simulated: true as const };
  }

  if (!destination) {
    throw new Error(
      "Stripe Connect destination account is required for live payouts (STRIPE_CONNECT_ACCOUNT or per-recipient account).",
    );
  }

  const transfer = await stripe().transfers.create({
    amount: payout.amount_cents,
    currency: "usd",
    destination,
    transfer_group: payout.referral_id ?? payout.id,
    metadata: {
      payout_id: payout.id,
      type: payout.type,
    },
  });

  const updated = await updatePayout(payout.id, {
    status: "paid",
    stripe_transfer_id: transfer.id,
    paid_at: new Date().toISOString(),
  });

  return { payout: updated, simulated: false as const };
}
