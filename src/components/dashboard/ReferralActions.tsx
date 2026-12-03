"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import type { Role } from "@/lib/types";

export function ReferralActions({
  role,
  customers,
  technicians,
  defaultCustomerId,
  defaultTechId,
}: {
  role: Role;
  customers: { id: string; name: string; phone: string }[];
  technicians: { id: string; name: string }[];
  defaultCustomerId?: string;
  defaultTechId?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    referredName: "",
    referredPhone: "",
    referredEmail: "",
    referrerCustomerId: defaultCustomerId ?? customers[0]?.id ?? "",
    techId: defaultTechId ?? "",
    source: "web",
  });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/referrals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Failed to create referral");
      return;
    }
    setOpen(false);
    setForm((f) => ({
      ...f,
      referredName: "",
      referredPhone: "",
      referredEmail: "",
    }));
    router.refresh();
  }

  return (
    <div>
      <button className="btn btn-primary" onClick={() => setOpen((v) => !v)}>
        {open ? "Close" : "New referral"}
      </button>
      {open && (
        <form
          onSubmit={onSubmit}
          className="panel absolute right-5 z-20 mt-3 w-[min(100vw-2.5rem,24rem)] space-y-3 p-4 sm:right-8"
        >
          <div>
            <label className="mb-1 block text-xs text-steel">Friend name</label>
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
            <label className="mb-1 block text-xs text-steel">Friend phone</label>
            <input
              className="input"
              value={form.referredPhone}
              onChange={(e) =>
                setForm((f) => ({ ...f, referredPhone: e.target.value }))
              }
              required
            />
          </div>
          {(role === "owner" || role === "tech") && (
            <div>
              <label className="mb-1 block text-xs text-steel">Referrer</label>
              <select
                className="input"
                value={form.referrerCustomerId}
                onChange={(e) =>
                  setForm((f) => ({ ...f, referrerCustomerId: e.target.value }))
                }
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          {role === "owner" && (
            <div>
              <label className="mb-1 block text-xs text-steel">Tech</label>
              <select
                className="input"
                value={form.techId}
                onChange={(e) =>
                  setForm((f) => ({ ...f, techId: e.target.value }))
                }
              >
                <option value="">Unassigned</option>
                {technicians.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          {error && <p className="text-sm text-red-300">{error}</p>}
          <button className="btn btn-primary w-full" disabled={loading}>
            {loading ? "Saving…" : "Save referral"}
          </button>
        </form>
      )}
    </div>
  );
}
