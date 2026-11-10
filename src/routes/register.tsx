import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthCard, AuthField, FormMessage, PasswordField } from "@/components/AuthCard";
import { Button } from "@/components/ui/button";
import { fieldErrors, registerDemoAccount, registerSchema } from "@/lib/demo-auth";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Register — Plate Scout" },
      { name: "description", content: "Create a Plate Scout demo account to scan food and track calories." },
      { property: "og:title", content: "Register — Plate Scout" },
      { property: "og:description", content: "Create your Plate Scout account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) { setErrors(fieldErrors(parsed.error.issues)); return; }
    setErrors({}); setBusy(true);
    try {
      await registerDemoAccount(parsed.data);
      await navigate({ to: "/", search: { registered: true } });
    } catch (err) {
      setFormError((err as Error).message);
    } finally { setBusy(false); }
  }

  return (
    <AuthCard title="Create Your Account" subtitle="Start recognizing your meals in seconds.">
      <form onSubmit={submit} noValidate className="mt-7 space-y-4">
        {formError && <FormMessage kind="error">{formError}</FormMessage>}
        <AuthField id="name" label="Full Name" autoComplete="name" placeholder="Your full name" maxLength={100} value={form.name} onChange={set("name")} error={errors["name"]} />
        <AuthField id="email" label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set("email")} error={errors["email"]} />
        <PasswordField id="password" label="Password" autoComplete="new-password" placeholder="Create a password" value={form.password} onChange={set("password")} error={errors["password"]} />
        <PasswordField id="confirmPassword" label="Confirm Password" autoComplete="new-password" placeholder="Repeat your password" value={form.confirmPassword} onChange={set("confirmPassword")} error={errors["confirmPassword"]} />
        <Button type="submit" disabled={busy} className="h-12 w-full rounded-xl bg-secondary font-semibold text-secondary-foreground hover:bg-secondary/90">
          {busy ? "Creating account…" : "Register"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account? <Link to="/" className="font-semibold text-secondary hover:underline">Login</Link>
      </p>
    </AuthCard>
  );
}
