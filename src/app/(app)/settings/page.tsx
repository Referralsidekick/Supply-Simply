import { auth } from "@/lib/auth";
import { dbMode, getStore } from "@/lib/db";
import { orgSlice } from "@/lib/analytics";
import { moneyExact, tradeLabel } from "@/lib/utils";
import { twilioConfigured } from "@/lib/sms";
import { stripeConfigured } from "@/lib/stripe";

export default async function SettingsPage() {
  const session = await auth();
  const store = await getStore();
  const { org } = orgSlice(store, session!.user.orgId);

  const integrations = [
    {
      name: "Database",
      status: dbMode() === "postgres" ? "Postgres connected" : "In-memory demo",
      ready: dbMode() === "postgres",
      hint: "Set DATABASE_URL (Postgres/Neon) on Vercel for persistence.",
    },
    {
      name: "Twilio SMS",
      status: twilioConfigured() ? "Live" : "Simulated",
      ready: twilioConfigured(),
      hint: "TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER",
    },
    {
      name: "Stripe payouts",
      status: stripeConfigured() ? "Live" : "Simulated",
      ready: stripeConfigured(),
      hint: "STRIPE_SECRET_KEY (+ Connect destination account for live transfers)",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-paper-bright">
          Settings
        </h1>
        <p className="mt-2 text-steel">
          Shop profile and integration readiness for production.
        </p>
      </div>

      <div className="panel p-6">
        <h2 className="font-[family-name:var(--font-display)] text-xl text-paper-bright">
          Organization
        </h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-wider text-steel">Name</dt>
            <dd className="mt-1 text-paper">{org?.name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-steel">Trade</dt>
            <dd className="mt-1 text-paper">
              {org ? tradeLabel(org.trade) : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-steel">
              Customer reward
            </dt>
            <dd className="mt-1 text-paper">
              {org ? moneyExact(org.reward_amount_cents) : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-steel">
              Tech spiff
            </dt>
            <dd className="mt-1 text-paper">
              {org ? moneyExact(org.tech_spiff_cents) : "—"}
            </dd>
          </div>
        </dl>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {integrations.map((item) => (
          <div key={item.name} className="panel p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-paper">{item.name}</h3>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  item.ready
                    ? "bg-mint/20 text-emerald-200"
                    : "bg-white/5 text-steel"
                }`}
              >
                {item.status}
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-steel">{item.hint}</p>
          </div>
        ))}
      </div>

      <div className="panel p-6 text-sm text-steel">
        <p>
          Auth secret: set <code className="text-paper">AUTH_SECRET</code> in
          Vercel. Public URL: set{" "}
          <code className="text-paper">AUTH_URL</code> /{" "}
          <code className="text-paper">NEXTAUTH_URL</code> to your deployment
          domain.
        </p>
        <p className="mt-3">
          Twilio webhook: point inbound SMS to{" "}
          <code className="text-paper">/api/sms/webhook</code> to auto-capture
          referrals from replies.
        </p>
      </div>
    </div>
  );
}
