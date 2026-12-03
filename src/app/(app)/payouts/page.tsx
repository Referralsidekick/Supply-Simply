import { auth } from "@/lib/auth";
import { getStore } from "@/lib/db";
import { orgSlice } from "@/lib/analytics";
import { moneyExact } from "@/lib/utils";
import { PayoutButton } from "@/components/dashboard/PayoutButton";

export default async function PayoutsPage() {
  const session = await auth();
  const store = await getStore();
  const { payouts, customers, technicians } = orgSlice(
    store,
    session!.user.orgId,
  );
  const role = session!.user.role;
  const customer = customers.find((c) => c.user_id === session!.user.id);
  const tech = technicians.find((t) => t.user_id === session!.user.id);

  const visible =
    role === "customer"
      ? payouts.filter((p) => p.customer_id === customer?.id)
      : role === "tech"
        ? payouts.filter((p) => p.tech_id === tech?.id)
        : payouts;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-paper-bright">
          Payouts
        </h1>
        <p className="mt-2 text-steel">
          Customer rewards and tech spiffs via Stripe Connect when configured.
        </p>
      </div>
      <div className="panel overflow-hidden">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-steel">
            <tr>
              <th className="px-5 py-3 font-medium">Type</th>
              <th className="px-5 py-3 font-medium">Recipient</th>
              <th className="px-5 py-3 font-medium">Amount</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((p) => {
              const recipient =
                p.type === "customer_reward"
                  ? customers.find((c) => c.id === p.customer_id)?.name
                  : technicians.find((t) => t.id === p.tech_id)?.name;
              return (
                <tr key={p.id} className="border-t border-white/5">
                  <td className="px-5 py-4 capitalize text-paper">
                    {p.type.replace("_", " ")}
                  </td>
                  <td className="px-5 py-4 text-steel">{recipient ?? "—"}</td>
                  <td className="px-5 py-4 text-paper">
                    {moneyExact(p.amount_cents)}
                  </td>
                  <td className="px-5 py-4 capitalize">{p.status}</td>
                  <td className="px-5 py-4">
                    {role === "owner" && p.status === "pending" ? (
                      <PayoutButton payoutId={p.id} />
                    ) : (
                      <span className="text-xs text-steel">
                        {p.stripe_transfer_id ?? "—"}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
