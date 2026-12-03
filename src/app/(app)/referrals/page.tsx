import { auth } from "@/lib/auth";
import { getStore } from "@/lib/db";
import { orgSlice } from "@/lib/analytics";
import { moneyExact } from "@/lib/utils";
import { ReferralActions } from "@/components/dashboard/ReferralActions";

export default async function ReferralsPage() {
  const session = await auth();
  const store = await getStore();
  const { referrals, customers, technicians, org } = orgSlice(
    store,
    session!.user.orgId,
  );

  const role = session!.user.role;
  const customer = customers.find((c) => c.user_id === session!.user.id);
  const tech = technicians.find((t) => t.user_id === session!.user.id);

  const visible =
    role === "customer"
      ? referrals.filter((r) => r.referrer_customer_id === customer?.id)
      : role === "tech"
        ? referrals.filter((r) => r.tech_id === tech?.id || !r.tech_id)
        : referrals;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl text-paper-bright">
            Referrals
          </h1>
          <p className="mt-2 text-steel">
            Capture from SMS replies or the public form. Reward set to{" "}
            {org ? moneyExact(org.reward_amount_cents) : "$25"}.
          </p>
        </div>
        <ReferralActions
          role={role}
          customers={customers.map((c) => ({ id: c.id, name: c.name, phone: c.phone }))}
          technicians={technicians.map((t) => ({ id: t.id, name: t.name }))}
          defaultCustomerId={customer?.id}
          defaultTechId={tech?.id}
        />
      </div>

      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-steel">
              <tr>
                <th className="px-5 py-3 font-medium">Referred</th>
                <th className="px-5 py-3 font-medium">Referrer</th>
                <th className="px-5 py-3 font-medium">Tech</th>
                <th className="px-5 py-3 font-medium">Source</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Ticket</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => {
                const referrer = customers.find(
                  (c) => c.id === r.referrer_customer_id,
                );
                const assigned = technicians.find((t) => t.id === r.tech_id);
                return (
                  <tr key={r.id} className="border-t border-white/5">
                    <td className="px-5 py-4">
                      <div className="text-paper">{r.referred_name}</div>
                      <div className="text-xs text-steel">{r.referred_phone}</div>
                    </td>
                    <td className="px-5 py-4 text-steel">
                      {referrer?.name ?? "—"}
                    </td>
                    <td className="px-5 py-4 text-steel">
                      {assigned?.name ?? "Unassigned"}
                    </td>
                    <td className="px-5 py-4 capitalize text-steel">{r.source}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full border border-white/10 px-2 py-1 text-xs capitalize">
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-paper">
                      {r.ticket_cents ? moneyExact(r.ticket_cents) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
