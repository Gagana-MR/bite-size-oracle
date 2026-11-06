import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { saveUser, type User } from "@/lib/auth";
import { getHistory } from "@/lib/history";
import { useQueryClient } from "@tanstack/react-query";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — NutriVision AI" },
      { name: "description", content: "Manage your NutriVision AI profile and daily calorie goal." },
      { property: "og:title", content: "Profile — NutriVision AI" },
      { property: "og:description", content: "Manage your profile and calorie goal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <AppShell title="Profile">{(u) => <ProfileForm user={u} />}</AppShell>,
});

function ProfileForm({ user }: { user: User }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(user.name);
  const [goal, setGoal] = useState(String(user.goal));
  const scans = getHistory().length;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const g = Number(goal);
    if (!name.trim()) { toast.error("Name can't be empty."); return; }
    if (!Number.isFinite(g) || g < 800 || g > 6000) { toast.error("Daily goal should be between 800 and 6000 kcal."); return; }
    try {
      await saveUser({ ...user, name: name.trim(), goal: Math.round(g) });
      await queryClient.invalidateQueries({ queryKey: ["current-user"] });
      toast.success("Profile saved");
    } catch { toast.error("Could not save your profile. Please try again."); }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className="glass flex items-center gap-4 rounded-3xl p-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-brand font-display text-2xl font-bold text-secondary-foreground">{name[0]?.toUpperCase()}</div>
        <div>
          <h1 className="font-display text-2xl font-bold capitalize">{name}</h1>
          <p className="text-sm text-muted-foreground">{user.phone || user.email} · {scans} scans</p>
        </div>
      </div>
      <form onSubmit={save} className="glass space-y-4 rounded-3xl p-6">
        <label className="block text-sm font-medium">Name
          <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-border bg-input/40 px-3 outline-none focus:border-primary" />
        </label>
        <label className="block text-sm font-medium">{user.phone ? "Phone number" : "Email"}
          <input value={user.phone || user.email} disabled className="mt-1 h-11 w-full rounded-xl border border-border bg-muted px-3 text-muted-foreground" />
        </label>
        <label className="block text-sm font-medium">Daily calorie goal (kcal)
          <input type="number" value={goal} onChange={(e) => setGoal(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-border bg-input/40 px-3 outline-none focus:border-primary" />
        </label>
        <button className="h-11 w-full rounded-xl bg-gradient-primary font-semibold text-primary-foreground hover:glow-primary">Save changes</button>
      </form>
    </div>
  );
}
