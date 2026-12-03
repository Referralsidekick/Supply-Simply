import { notFound } from "next/navigation";
import { findToken, getStore } from "@/lib/db";
import { moneyExact, tradeLabel } from "@/lib/utils";
import { PublicReferralForm } from "@/components/referral/PublicReferralForm";

export default async function PublicReferralPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const tokenRow = await findToken(token);
  if (!tokenRow) notFound();

  const store = await getStore();
  const org = store.organizations.find((o) => o.id === tokenRow.org_id);
  const customer = store.customers.find((c) => c.id === tokenRow.customer_id);
  const tech = store.technicians.find((t) => t.id === tokenRow.tech_id);
  if (!org) notFound();

  return (
    <div className="grain relative flex min-h-screen items-center justify-center px-6 py-16">
      <div className="blueprint-grid pointer-events-none absolute inset-0" />
      <div className="relative z-10 w-full max-w-md">
        <div className="text-sm uppercase tracking-[0.2em] text-signal">
          {org.name}
        </div>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl text-paper-bright">
          Refer a friend
        </h1>
        <p className="mt-3 text-steel">
          {customer
            ? `${customer.name}, share someone who needs ${tradeLabel(org.trade).toLowerCase()} help.`
            : tech
              ? `Referred by ${tech.name} at ${org.name}.`
              : `Know someone who needs ${tradeLabel(org.trade).toLowerCase()}?`}{" "}
          You get {moneyExact(org.reward_amount_cents)} when they get serviced.
        </p>
        <div className="panel mt-6 p-5">
          <ol className="mb-5 space-y-2 text-sm text-steel">
            <li>1. Refer your friend</li>
            <li>2. They receive priority scheduling</li>
            <li>3. You get rewarded</li>
          </ol>
          <PublicReferralForm
            token={token}
            rewardLabel={moneyExact(org.reward_amount_cents)}
          />
        </div>
      </div>
    </div>
  );
}
