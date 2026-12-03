import Link from "next/link";
import { auth } from "@/lib/auth";
import { getStore } from "@/lib/db";
import { dashboardMetrics, orgSlice } from "@/lib/analytics";
import { money, moneyExact } from "@/lib/utils";
import { StatCards } from "@/components/dashboard/StatCards";

export default async function DashboardPage() {
  const session = await auth();
  const store = await getStore();
  const orgId = session!.user.orgId;
  const metrics = dashboardMetrics(store, orgId);
  const { org, referrals, messages, customers } = orgSlice(store, orgId);

  const recent = referrals.slice(0, 5);
  const thread = messages.slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-signal">
            {org?.name ?? "Your shop"} · CRM
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl text-paper-bright sm:text-4xl">
            Referral growth engine
          </h1>
          <p className="mt-2 max-w-2xl text-steel">
            Ask, capture, reward, and prove revenue — seeded with Reynolds HVAC
            as the working example.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/referrals" className="btn btn-ghost">
            View pipeline
          </Link>
          <Link href="/campaigns" className="btn btn-primary">
            Run SMS ask
          </Link>
        </div>
      </div>

      <StatCards
        items={[
          {
            label: "Referral revenue",
            value: metrics.revenueLabel,
            hint: `${metrics.totalReferrals} referrals tracked`,
          },
          {
            label: "Avg ticket",
            value: metrics.avgTicketLabel,
            hint: "Won + paid jobs",
          },
          {
            label: "Active customers",
            value: String(metrics.activeCustomers),
            hint: `${metrics.lapsedCustomers} lapsed for win-back`,
          },
          {
            label: "Pending payouts",
            value: money(metrics.pendingPayoutCents),
            hint: `${metrics.pendingPayoutCount} waiting`,
          },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <h2 className="font-[family-name:var(--font-display)] text-xl text-paper-bright">
              Referral pipeline
            </h2>
            <div className="flex gap-2 text-xs text-steel">
              {Object.entries(metrics.pipeline).map(([k, v]) => (
                <span
                  key={k}
                  className="rounded-full border border-white/10 px-2 py-1 capitalize"
                >
                  {k} {v}
                </span>
              ))}
            </div>
          </div>
          <div className="divide-y divide-white/5">
            {recent.map((r) => {
              const referrer = customers.find(
                (c) => c.id === r.referrer_customer_id,
              );
              return (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div>
                    <div className="text-paper">{r.referred_name}</div>
                    <div className="text-xs text-steel">
                      via {referrer?.name ?? "unknown"} · {r.source} ·{" "}
                      {r.referred_phone}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="rounded-full border border-white/10 px-2 py-1 text-xs capitalize text-paper">
                      {r.status}
                    </div>
                    <div className="mt-1 text-xs text-steel">
                      {r.ticket_cents ? moneyExact(r.ticket_cents) : "—"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel overflow-hidden">
          <div className="border-b border-white/10 px-5 py-4">
            <h2 className="font-[family-name:var(--font-display)] text-xl text-paper-bright">
              SMS thread
            </h2>
            <p className="text-xs text-steel">Lifecycle → referral ask → capture</p>
          </div>
          <div className="space-y-3 p-5">
            {thread.map((m) => (
              <div
                key={m.id}
                className={`max-w-[95%] rounded-2xl px-3 py-2 text-sm ${
                  m.direction === "outbound"
                    ? "bubble-out ml-auto rounded-br-md"
                    : "bubble-in rounded-bl-md"
                }`}
              >
                {m.body}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel p-5">
        <h2 className="font-[family-name:var(--font-display)] text-xl text-paper-bright">
          Tech leaderboard snapshot
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-steel">
              <tr>
                <th className="pb-3 font-medium">#</th>
                <th className="pb-3 font-medium">Tech</th>
                <th className="pb-3 font-medium">Refs</th>
                <th className="pb-3 font-medium">Conv</th>
                <th className="pb-3 font-medium">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {metrics.leaderboard.map((row, i) => (
                <tr key={row.id} className="border-t border-white/5">
                  <td className="py-3 text-steel">{i + 1}</td>
                  <td className="py-3 text-paper">{row.name}</td>
                  <td className="py-3">{row.referrals}</td>
                  <td className="py-3">{row.converted}</td>
                  <td className="py-3 text-signal">{row.revenueLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
