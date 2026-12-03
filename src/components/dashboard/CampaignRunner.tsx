"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CampaignRunner({
  campaignId,
  customers,
}: {
  campaignId: string;
  customers: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  async function run() {
    setLoading(true);
    setResult(null);
    const res = await fetch("/api/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ campaignId, customerId }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setResult(data.error || "Failed");
      return;
    }
    setResult(data.simulated ? "Simulated send logged" : "SMS sent via Twilio");
    router.refresh();
  }

  return (
    <div className="w-full max-w-xs space-y-2">
      <select
        className="input"
        value={customerId}
        onChange={(e) => setCustomerId(e.target.value)}
      >
        {customers.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <button className="btn btn-primary w-full" onClick={run} disabled={loading}>
        {loading ? "Sending…" : "Send to customer"}
      </button>
      {result && <p className="text-xs text-signal">{result}</p>}
    </div>
  );
}
