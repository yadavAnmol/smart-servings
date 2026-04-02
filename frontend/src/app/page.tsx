import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-20">
        <div className="inline-flex w-fit rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1 text-sm text-emerald-300">
          Smart Servings • Phase 2
        </div>

        <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
          Personalized meal planning that starts with real user data
        </h1>

        <p className="max-w-3xl text-lg text-slate-300">
          Sign up, complete onboarding, and store your dietary profile securely.
        </p>

        <div className="flex gap-4">
          <Link
            href="/auth"
            className="rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-black"
          >
            Get started
          </Link>

          <Link
            href="/onboarding"
            className="rounded-xl border border-slate-700 px-5 py-3 font-semibold"
          >
            Open onboarding
          </Link>
        </div>
      </section>
    </main>
  );
}