import { auth } from "@/lib/auth";
import { getStore } from "@/lib/db";
import { orgSlice } from "@/lib/analytics";
import { CampaignRunner } from "@/components/dashboard/CampaignRunner";

export default async function CampaignsPage() {
  const session = await auth();
  const store = await getStore();
  const { campaigns, customers } = orgSlice(store, session!.user.orgId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-paper-bright">
          Campaigns
        </h1>
        <p className="mt-2 text-steel">
          Lifecycle reminders, referral asks, and win-backs. Twilio when
          configured; simulated otherwise.
        </p>
      </div>
      <div className="grid gap-4">
        {campaigns.map((c) => (
          <div key={c.id} className="panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-[0.16em] text-steel">
                  {c.type.replace("_", " ")} · {c.status}
                </div>
                <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl text-paper-bright">
                  {c.name}
                </h2>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-steel">
                  {c.message_template}
                </p>
                <p className="mt-3 text-xs text-steel">
                  Sent {c.sent_count} · Replies {c.reply_count}
                </p>
              </div>
              <CampaignRunner
                campaignId={c.id}
                customers={customers.map((cust) => ({
                  id: cust.id,
                  name: cust.name,
                }))}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
