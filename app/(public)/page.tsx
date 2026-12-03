import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <p className="text-sm tracking-[0.2em] uppercase text-zinc-500">
        Supply Simply
      </p>
      <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
        Landscaper&apos;s Depot
      </h1>
      <p className="max-w-md text-base leading-7 text-zinc-600">
        Phase 0 placeholder for the Lebanon, TN demo yard. Calculator, dispatch,
        and driver flows come in later phases.
      </p>
      <nav className="flex flex-wrap items-center justify-center gap-4 text-sm text-zinc-700">
        <Link className="underline underline-offset-4 hover:text-zinc-900" href="/admin">
          Admin
        </Link>
        <Link className="underline underline-offset-4 hover:text-zinc-900" href="/driver">
          Driver
        </Link>
      </nav>
    </main>
  );
}
