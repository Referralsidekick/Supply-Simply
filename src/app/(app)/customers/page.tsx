import { auth } from "@/lib/auth";
import { getStore } from "@/lib/db";
import { orgSlice } from "@/lib/analytics";
import { SendReferralAskButton } from "@/components/dashboard/SendReferralAskButton";

export default async function CustomersPage() {
  const session = await auth();
  const store = await getStore();
  const { customers, org } = orgSlice(store, session!.user.orgId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-paper-bright">
          Customers
        </h1>
        <p className="mt-2 text-steel">
          Book of business for {org?.name}. Send a referral ask by SMS from any
          row.
        </p>
      </div>
      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-steel">
              <tr>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Phone</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Last service</th>
                <th className="px-5 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-t border-white/5">
                  <td className="px-5 py-4">
                    <div className="text-paper">{c.name}</div>
                    <div className="text-xs text-steel">{c.email ?? c.address}</div>
                  </td>
                  <td className="px-5 py-4 text-steel">{c.phone}</td>
                  <td className="px-5 py-4 capitalize text-paper">{c.status}</td>
                  <td className="px-5 py-4 text-steel">
                    {c.last_service_at
                      ? new Date(c.last_service_at).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="px-5 py-4">
                    <SendReferralAskButton
                      customerId={c.id}
                      customerName={c.name}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
