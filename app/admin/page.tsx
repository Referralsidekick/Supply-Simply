import Link from "next/link";

export default function AdminPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <p className="text-sm tracking-[0.2em] uppercase text-zinc-500">
        Supply Simply
      </p>
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
        Admin
      </h1>
      <p className="max-w-md text-base leading-7 text-zinc-600">
        Back-office and dispatch placeholder. Phase 0 scaffold only.
      </p>
      <Link className="text-sm underline underline-offset-4" href="/">
        Back to home
      </Link>
    </main>
  );
}
