"use client";

import { FormEvent, useState } from "react";

export function PublicReferralForm({
  token,
  rewardLabel,
}: {
  token: string;
  rewardLabel: string;
}) {
  const [form, setForm] = useState({
    referredName: "",
    referredPhone: "",
    referredEmail: "",
  });
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/referrals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, token, source: "web" }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Could not submit");
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="rounded-xl border border-mint/30 bg-mint/10 p-4 text-sm text-emerald-100">
        Thanks — we got the referral. Your {rewardLabel} thank-you is queued
        once they get serviced.
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div>
        <label className="mb-1 block text-xs text-steel">Friend&apos;s name</label>
        <input
          className="input"
          value={form.referredName}
          onChange={(e) =>
            setForm((f) => ({ ...f, referredName: e.target.value }))
          }
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-xs text-steel">Mobile number</label>
        <input
          className="input"
          value={form.referredPhone}
          onChange={(e) =>
            setForm((f) => ({ ...f, referredPhone: e.target.value }))
          }
          required
        />
      </div>
      <div>
        <label className="mb-1 block text-xs text-steel">Email (optional)</label>
        <input
          className="input"
          type="email"
          value={form.referredEmail}
          onChange={(e) =>
            setForm((f) => ({ ...f, referredEmail: e.target.value }))
          }
        />
      </div>
      {error && <p className="text-sm text-red-300">{error}</p>}
      <button className="btn btn-primary w-full" disabled={loading}>
        {loading ? "Sending…" : "Submit referral"}
      </button>
    </form>
  );
}
