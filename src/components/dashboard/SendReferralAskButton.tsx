"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function SendReferralAskButton({
  customerId,
  customerName,
}: {
  customerId: string;
  customerName: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  async function send() {
    setLoading(true);
    setNote(null);
    const res = await fetch("/api/sms/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerId, kind: "referral_ask" }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setNote(data.error || "Failed");
      return;
    }
    setNote(data.simulated ? `Simulated SMS to ${customerName}` : `SMS sent`);
    router.refresh();
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        className="btn btn-ghost px-3 py-1.5 text-xs"
        onClick={send}
        disabled={loading}
      >
        {loading ? "Sending…" : "SMS referral ask"}
      </button>
      {note && <span className="text-[11px] text-signal">{note}</span>}
    </div>
  );
}
