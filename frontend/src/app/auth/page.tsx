"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        if (data.session) {
          setMessage("Signup successful. Redirecting...");
          router.push("/onboarding");
        } else {
          setMessage(
            "Signup successful. Check your email if confirmation is enabled in Supabase."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        setMessage("Login successful. Redirecting...");
        router.push("/onboarding");
      }
    } catch (err: any) {
      setMessage(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-white">
      <div className="mx-auto max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8">
        <h1 className="mb-2 text-3xl font-bold">Smart Servings</h1>
        <p className="mb-6 text-slate-400">
          Create an account or log in to continue.
        </p>

        <div className="mb-6 flex gap-2">
          <button
            className={`rounded-lg px-4 py-2 ${
              mode === "signup"
                ? "bg-emerald-500 text-black"
                : "bg-slate-800 text-white"
            }`}
            onClick={() => setMode("signup")}
            type="button"
          >
            Sign up
          </button>
          <button
            className={`rounded-lg px-4 py-2 ${
              mode === "login"
                ? "bg-emerald-500 text-black"
                : "bg-slate-800 text-white"
            }`}
            onClick={() => setMode("login")}
            type="button"
          >
            Log in
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />

          <button
            className="w-full rounded-lg bg-emerald-500 px-4 py-3 font-semibold text-black disabled:opacity-60"
            type="submit"
            disabled={loading}
          >
            {loading ? "Please wait..." : mode === "signup" ? "Create account" : "Log in"}
          </button>
        </form>

        {message && (
          <p className="mt-4 rounded-lg bg-slate-800 p-3 text-sm text-slate-200">
            {message}
          </p>
        )}
      </div>
    </main>
  );
}