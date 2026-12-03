"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { BrandMark } from "@/components/ui/BrandMark";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("owner@reynoldshvac.com");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password.");
      return;
    }
    router.push(params.get("callbackUrl") || "/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="panel mt-8 space-y-4 p-6">
      <div>
        <label className="mb-1.5 block text-sm text-steel">Email</label>
        <input
          className="input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm text-steel">Password</label>
        <input
          className="input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      {error && <p className="text-sm text-red-300">{error}</p>}
      <button className="btn btn-primary w-full" disabled={loading}>
        {loading ? "Signing in…" : "Sign in"}
      </button>
      <div className="rounded-xl border border-white/10 bg-black/20 p-3 text-xs leading-relaxed text-steel">
        Demo accounts (password <span className="text-paper">demo1234</span>):
        <br />
        Owner · <span className="text-paper">owner@reynoldshvac.com</span>
        <br />
        Tech · <span className="text-paper">carlos@reynoldshvac.com</span>
        <br />
        Customer · <span className="text-paper">sara@example.com</span>
      </div>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="grain relative flex min-h-screen items-center justify-center px-6 py-16">
      <div className="blueprint-grid pointer-events-none absolute inset-0" />
      <div className="relative z-10 w-full max-w-md">
        <BrandMark />
        <h1 className="mt-8 font-[family-name:var(--font-display)] text-3xl text-paper-bright">
          Sign in
        </h1>
        <p className="mt-2 text-steel">
          New shop?{" "}
          <Link href="/signup" className="text-signal hover:underline">
            Create an account
          </Link>
        </p>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
