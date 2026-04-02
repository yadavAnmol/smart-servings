"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

type ProfileForm = {
  full_name: string;
  age: string;
  gender: string;
  height_cm: string;
  weight_kg: string;
  activity_level: string;
  goal_type: string;
  diet_type: string;
  likes: string;
  dislikes: string;
  allergies: string;
  medical_conditions: string;
  meals_per_day: string;
  budget_level: string;
};

const initialForm: ProfileForm = {
  full_name: "",
  age: "",
  gender: "prefer_not_to_say",
  height_cm: "",
  weight_kg: "",
  activity_level: "moderate",
  goal_type: "maintenance",
  diet_type: "veg",
  likes: "",
  dislikes: "",
  allergies: "",
  medical_conditions: "",
  meals_per_day: "4",
  budget_level: "medium",
};

function splitCsv(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function OnboardingPage() {
  const router = useRouter();
  const [form, setForm] = useState<ProfileForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/auth");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (!error && data) {
        setForm({
          full_name: data.full_name ?? "",
          age: data.age?.toString() ?? "",
          gender: data.gender ?? "prefer_not_to_say",
          height_cm: data.height_cm?.toString() ?? "",
          weight_kg: data.weight_kg?.toString() ?? "",
          activity_level: data.activity_level ?? "moderate",
          goal_type: data.goal_type ?? "maintenance",
          diet_type: data.diet_type ?? "veg",
          likes: (data.likes ?? []).join(", "),
          dislikes: (data.dislikes ?? []).join(", "),
          allergies: (data.allergies ?? []).join(", "),
          medical_conditions: (data.medical_conditions ?? []).join(", "),
          meals_per_day: data.meals_per_day?.toString() ?? "4",
          budget_level: data.budget_level ?? "medium",
        });
      }

      setLoading(false);
    }

    loadProfile();
  }, [router]);

  function updateField<K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/auth");
      return;
    }

    const payload = {
      id: user.id,
      email: user.email ?? null,
      full_name: form.full_name,
      age: form.age ? Number(form.age) : null,
      gender: form.gender,
      height_cm: form.height_cm ? Number(form.height_cm) : null,
      weight_kg: form.weight_kg ? Number(form.weight_kg) : null,
      activity_level: form.activity_level,
      goal_type: form.goal_type,
      diet_type: form.diet_type,
      likes: splitCsv(form.likes),
      dislikes: splitCsv(form.dislikes),
      allergies: splitCsv(form.allergies),
      medical_conditions: splitCsv(form.medical_conditions),
      meals_per_day: form.meals_per_day ? Number(form.meals_per_day) : null,
      budget_level: form.budget_level,
    };

    const { error } = await supabase.from("profiles").upsert(payload);

    if (error) {
      setMessage(error.message);
      setSaving(false);
      return;
    }

    setMessage("Profile saved successfully.");
    setSaving(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/auth");
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 p-8 text-white">
        Loading...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-800 bg-slate-900 p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Onboarding</h1>
            <p className="text-slate-400">
              Fill your profile so the meal engine can generate personalized plans.
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-lg bg-slate-800 px-4 py-2"
            type="button"
          >
            Logout
          </button>
        </div>

        <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
          <input className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3" placeholder="Full name" value={form.full_name} onChange={(e) => updateField("full_name", e.target.value)} />
          <input className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3" placeholder="Age" type="number" value={form.age} onChange={(e) => updateField("age", e.target.value)} />

          <select className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3" value={form.gender} onChange={(e) => updateField("gender", e.target.value)}>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
            <option value="prefer_not_to_say">Prefer not to say</option>
          </select>

          <select className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3" value={form.activity_level} onChange={(e) => updateField("activity_level", e.target.value)}>
            <option value="sedentary">Sedentary</option>
            <option value="light">Light</option>
            <option value="moderate">Moderate</option>
            <option value="active">Active</option>
            <option value="very_active">Very active</option>
          </select>

          <input className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3" placeholder="Height (cm)" type="number" value={form.height_cm} onChange={(e) => updateField("height_cm", e.target.value)} />
          <input className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3" placeholder="Weight (kg)" type="number" value={form.weight_kg} onChange={(e) => updateField("weight_kg", e.target.value)} />

          <select className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3" value={form.goal_type} onChange={(e) => updateField("goal_type", e.target.value)}>
            <option value="weight_loss">Weight loss</option>
            <option value="maintenance">Maintenance</option>
            <option value="muscle_gain">Muscle gain</option>
          </select>

          <select className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3" value={form.diet_type} onChange={(e) => updateField("diet_type", e.target.value)}>
            <option value="veg">Veg</option>
            <option value="nonveg">Non-veg</option>
            <option value="vegan">Vegan</option>
            <option value="eggetarian">Eggetarian</option>
            <option value="jain">Jain</option>
          </select>

          <input className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 sm:col-span-2" placeholder="Likes (comma separated)" value={form.likes} onChange={(e) => updateField("likes", e.target.value)} />
          <input className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 sm:col-span-2" placeholder="Dislikes (comma separated)" value={form.dislikes} onChange={(e) => updateField("dislikes", e.target.value)} />
          <input className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 sm:col-span-2" placeholder="Allergies (comma separated)" value={form.allergies} onChange={(e) => updateField("allergies", e.target.value)} />
          <input className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 sm:col-span-2" placeholder="Medical conditions (comma separated)" value={form.medical_conditions} onChange={(e) => updateField("medical_conditions", e.target.value)} />

          <input className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3" placeholder="Meals per day" type="number" value={form.meals_per_day} onChange={(e) => updateField("meals_per_day", e.target.value)} />

          <select className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3" value={form.budget_level} onChange={(e) => updateField("budget_level", e.target.value)}>
            <option value="low">Low budget</option>
            <option value="medium">Medium budget</option>
            <option value="high">High budget</option>
          </select>

          <button
            className="sm:col-span-2 rounded-lg bg-emerald-500 px-4 py-3 font-semibold text-black disabled:opacity-60"
            type="submit"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save profile"}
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