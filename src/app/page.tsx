import Link from "next/link";
import { BrandMark } from "@/components/ui/BrandMark";
import { SmsDemo } from "@/components/landing/SmsDemo";

const stats = [
  { label: "Say they'd refer", value: "83%" },
  { label: "Actually do", value: "29%" },
  { label: "We close the gap", value: "3×" },
];

const features = [
  {
    title: "Referral ask + capture",
    body: "SMS conversations and one-tap web forms turn happy customers into booked jobs — with attribution back to the tech.",
  },
  {
    title: "Rewards that pay out",
    body: "Customer thank-yous and tech spiffs via Stripe. Pending, processing, paid — visible in the CRM.",
  },
  {
    title: "Leaderboards that move techs",
    body: "Conversions and revenue by technician. Motivation without another spreadsheet.",
  },
  {
    title: "Lifecycle + win-backs",
    body: "Tune-up reminders and lapsed-customer campaigns in your company's voice, ready for Twilio.",
  },
];

export default function HomePage() {
  return (
    <div className="grain relative min-h-screen overflow-hidden">
      <div className="blueprint-grid pointer-events-none absolute inset-0" />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <BrandMark />
        <nav className="flex items-center gap-3">
          <Link href="/login" className="btn btn-ghost hidden sm:inline-flex">
            Sign in
          </Link>
          <Link href="/signup" className="btn btn-primary">
            Start free demo
          </Link>
        </nav>
      </header>

      <main className="relative z-10">
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pb-20 pt-8 lg:grid-cols-[1.1fr_0.9fr] lg:pt-12">
          <div>
            <p className="animate-rise mb-4 text-sm uppercase tracking-[0.22em] text-signal">
              Referral AI for HVAC, plumbing & the trades
            </p>
            <h1 className="animate-rise-delay-1 font-[family-name:var(--font-display)] text-5xl leading-[0.95] tracking-tight text-paper-bright sm:text-6xl lg:text-7xl">
              Referral
              <br />
              Sidekick
            </h1>
            <p className="animate-rise-delay-2 mt-6 max-w-xl text-lg leading-relaxed text-steel">
              AI that asks for referrals, captures them by SMS and web, rewards
              customers, and runs the tech leaderboard — so home service
              companies grow without buying more leads.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="btn btn-primary">
                Launch CRM demo
              </Link>
              <Link href="/r/sara-refer" className="btn btn-ghost">
                Try customer referral form
              </Link>
            </div>
            <p className="mt-4 text-sm text-steel">
              Demo login:{" "}
              <span className="text-paper">owner@reynoldshvac.com</span> /{" "}
              <span className="text-paper">demo1234</span>
            </p>
          </div>
          <SmsDemo />
        </section>

        <section className="border-y border-white/10 bg-black/20 py-14">
          <div className="mx-auto grid max-w-6xl gap-8 px-6 sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="text-center sm:text-left">
                <div className="font-[family-name:var(--font-display)] text-4xl text-paper-bright">
                  {s.value}
                </div>
                <div className="mt-2 text-sm text-steel">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="max-w-2xl font-[family-name:var(--font-display)] text-3xl tracking-tight text-paper-bright sm:text-4xl">
            Built for the trades. Proven like referrals.
          </h2>
          <p className="mt-4 max-w-2xl text-steel">
            Reynolds HVAC is the seeded example — works the same for plumbing,
            electrical, garage doors, roofing, and multi-trade shops.
          </p>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {features.map((f) => (
              <div key={f.title} className="panel p-6">
                <h3 className="font-[family-name:var(--font-display)] text-xl text-paper-bright">
                  {f.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-steel">
                  {f.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-24">
          <div className="panel overflow-hidden p-8 sm:p-12">
            <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-3xl text-paper-bright sm:text-4xl">
                  Real dashboards. Real payouts. Real SMS.
                </h2>
                <p className="mt-4 max-w-xl text-steel">
                  Connect Twilio and Stripe when you&apos;re ready. Until then,
                  the demo runs fully simulated so you can ship the workflow
                  today.
                </p>
              </div>
              <Link href="/login" className="btn btn-primary">
                Open owner dashboard
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/10 px-6 py-8 text-center text-sm text-steel">
        Referral Sidekick · GitHub + Vercel ready · HVAC demo org included
      </footer>
    </div>
  );
}
