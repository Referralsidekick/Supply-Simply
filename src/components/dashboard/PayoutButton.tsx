"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function PayoutButton({ payoutId }: { payoutId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  async function pay() {
    setLoading(true);
    setNote(null);
    const res = await fetch("/api/payouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payoutId }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setNote(data.error || "Failed");
      return;
    }
    setNote(data.simulated ? "Marked paid (simulated)" : "Paid via Stripe");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        className="btn btn-primary px-3 py-1.5 text-xs"
        onClick={pay}
        disabled={loading}
      >
        {loading ? "Paying…" : "Pay now"}
      </button>
      {note && <span className="text-[11px] text-signal">{note}</span>}
    </div>
  );
}
