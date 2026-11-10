import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AuthCard, AuthField, FormMessage, PasswordField } from "@/components/AuthCard";
import { Button } from "@/components/ui/button";
import { fieldErrors, getDemoSession, loginDemoAccount, loginSchema } from "@/lib/demo-auth";
import { getProfile, saveProfile } from "@/lib/profile";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { registered?: boolean } =>
    search["registered"] === true || search["registered"] === "true" ? { registered: true } : {},
  head: () => ({
    meta: [
      { title: "Login — Plate Scout" },
      { name: "description", content: "Log in to Plate Scout to scan your food and estimate calories with AI." },
      { property: "og:title", content: "Login — Plate Scout" },
      { property: "og:description", content: "AI food recognition and calorie guide." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { registered } = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (getDemoSession()) void navigate({ to: "/home", replace: true }); }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) { setErrors(fieldErrors(parsed.error.issues)); return; }
    setErrors({}); setBusy(true);
    try {
      const session = await loginDemoAccount(parsed.data);
      saveProfile({ ...getProfile(), name: session.name });
      queryClient.removeQueries({ queryKey: ["profile"] });
      await navigate({ to: "/home", replace: true });
    } catch (err) {
      setFormError((err as Error).message);
    } finally { setBusy(false); }
  }

  return (
    <AuthCard title="Welcome Back" subtitle="Log in to continue scanning your meals.">
      <form onSubmit={submit} noValidate className="mt-7 space-y-4">
        {registered && !formError && <FormMessage kind="success">Account created! Log in with your email and password.</FormMessage>}
        {formError && <FormMessage kind="error">{formError}</FormMessage>}
        <AuthField id="email" label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={errors["email"]} />
        <PasswordField id="password" label="Password" autoComplete="current-password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors["password"]} />
        <Button type="submit" disabled={busy} className="h-12 w-full rounded-xl bg-secondary font-semibold text-secondary-foreground hover:bg-secondary/90">
          {busy ? "Logging in…" : "Login"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don't have an account? <Link to="/register" className="font-semibold text-secondary hover:underline">Register</Link>
      </p>
    </AuthCard>
  );
}
