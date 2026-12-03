import type { StoreData } from "./types";
import { money } from "./utils";

export function orgSlice(store: StoreData, orgId: string) {
  return {
    org: store.organizations.find((o) => o.id === orgId) ?? null,
    customers: store.customers.filter((c) => c.org_id === orgId),
    technicians: store.technicians.filter((t) => t.org_id === orgId),
    referrals: store.referrals.filter((r) => r.org_id === orgId),
    campaigns: store.campaigns.filter((c) => c.org_id === orgId),
    messages: store.messages.filter((m) => m.org_id === orgId),
    payouts: store.payouts.filter((p) => p.org_id === orgId),
  };
}

export function dashboardMetrics(store: StoreData, orgId: string) {
  const { referrals, customers, payouts, technicians } = orgSlice(store, orgId);
  const won = referrals.filter((r) =>
    ["won", "paid"].includes(r.status),
  );
  const revenue = won.reduce((sum, r) => sum + (r.ticket_cents ?? 0), 0);
  const pendingPayouts = payouts.filter((p) => p.status === "pending");
  const avgTicket =
    won.length > 0
      ? Math.round(revenue / won.length)
      : 0;

  const leaderboard = technicians
    .map((tech) => {
      const techRefs = referrals.filter((r) => r.tech_id === tech.id);
      const converted = techRefs.filter((r) =>
        ["won", "paid", "scheduled"].includes(r.status),
      );
      const rev = techRefs
        .filter((r) => ["won", "paid"].includes(r.status))
        .reduce((sum, r) => sum + (r.ticket_cents ?? 0), 0);
      return {
        id: tech.id,
        name: tech.name,
        referrals: techRefs.length,
        converted: converted.length,
        revenue: rev,
        revenueLabel: money(rev),
      };
    })
    .sort((a, b) => b.revenue - a.revenue || b.referrals - a.referrals);

  return {
    totalReferrals: referrals.length,
    revenue,
    revenueLabel: money(revenue),
    avgTicket,
    avgTicketLabel: money(avgTicket),
    activeCustomers: customers.filter((c) => c.status === "active").length,
    lapsedCustomers: customers.filter((c) => c.status === "lapsed").length,
    pendingPayoutCents: pendingPayouts.reduce(
      (sum, p) => sum + p.amount_cents,
      0,
    ),
    pendingPayoutCount: pendingPayouts.length,
    leaderboard,
    pipeline: {
      new: referrals.filter((r) => r.status === "new").length,
      contacted: referrals.filter((r) => r.status === "contacted").length,
      scheduled: referrals.filter((r) => r.status === "scheduled").length,
      won: won.length,
      lost: referrals.filter((r) => r.status === "lost").length,
    },
  };
}
