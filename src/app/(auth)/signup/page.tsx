"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { BrandMark } from "@/components/ui/BrandMark";

const trades = [
  { value: "hvac", label: "HVAC" },
  { value: "plumbing", label: "Plumbing" },
  { value: "electrical", label: "Electrical" },
  { value: "garage_doors", label: "Garage doors" },
  { value: "roofing", label: "Roofing" },
  { value: "general", label: "Multi-trade" },
];

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    companyName: "",
    trade: "hvac",
    name: "",
    email: "",
    password: "",
    phone: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoading(false);
      setError(data.error || "Could not create account");
      return;
    }
    const login = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });
    setLoading(false);
    if (login?.error) {
      router.push("/login");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="grain relative flex min-h-screen items-center justify-center px-6 py-16">
      <div className="blueprint-grid pointer-events-none absolute inset-0" />
      <div className="relative z-10 w-full max-w-lg">
        <BrandMark />
        <h1 className="mt-8 font-[family-name:var(--font-display)] text-3xl text-paper-bright">
          Create your shop
        </h1>
        <p className="mt-2 text-steel">
          Already running?{" "}
          <Link href="/login" className="text-signal hover:underline">
            Sign in
          </Link>
        </p>
        <form onSubmit={onSubmit} className="panel mt-8 grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm text-steel">Company</label>
            <input
              className="input"
              value={form.companyName}
              onChange={(e) =>
                setForm((f) => ({ ...f, companyName: e.target.value }))
              }
              placeholder="Reynolds HVAC"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-steel">Trade</label>
            <select
              className="input"
              value={form.trade}
              onChange={(e) => setForm((f) => ({ ...f, trade: e.target.value }))}
            >
              {trades.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-steel">Your name</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-steel">Work email</label>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-steel">Password</label>
            <input
              className="input"
              type="password"
              minLength={6}
              value={form.password}
              onChange={(e) =>
                setForm((f) => ({ ...f, password: e.target.value }))
              }
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm text-steel">
              Shop phone (optional)
            </label>
            <input
              className="input"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              placeholder="+1..."
            />
          </div>
          {error && (
            <p className="sm:col-span-2 text-sm text-red-300">{error}</p>
          )}
          <button
            className="btn btn-primary sm:col-span-2"
            disabled={loading}
          >
            {loading ? "Creating…" : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
}
