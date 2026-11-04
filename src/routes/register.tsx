import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, Lock, Mail, User } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout, Field } from "@/components/AuthLayout";
import { isValidEmail, signUp } from "@/lib/auth";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create account — NutriVision AI" },
      { name: "description", content: "Create your NutriVision AI account and start tracking calories with AI." },
      { property: "og:title", content: "Create account — NutriVision AI" },
      { property: "og:description", content: "Start your nutrition journey with AI food recognition." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Register,
});

function Register() {
  const navigate = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; confirm?: string }>({});
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: { name?: string; email?: string; password?: string; confirm?: string } = {};
    if (!f.name.trim()) er.name = "Name is required.";
    if (!isValidEmail(f.email)) er.email = "Enter a valid email address.";
    if (f.password.length < 6) er.password = "Password must be at least 6 characters.";
    if (f.confirm !== f.password) er.confirm = "Passwords don't match.";
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    await signUp(f.name.trim(), f.email.trim(), f.password);
    setLoading(false);
    toast.success("Account created!");
    navigate({ to: "/home" });
  }

  return (
    <AuthLayout>
      <h2 className="text-center font-display text-3xl font-bold">Create Account</h2>
      <p className="mt-2 text-center text-sm text-muted-foreground">Join NutriVision and eat smarter.</p>
      <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
        <Field icon={<User className="h-4 w-4" />} placeholder="Full name" value={f.name} onChange={set("name")} error={errors.name} />
        <Field icon={<Mail className="h-4 w-4" />} type="email" placeholder="you@example.com" value={f.email} onChange={set("email")} error={errors.email} />
        <Field icon={<Lock className="h-4 w-4" />} type="password" placeholder="Password" value={f.password} onChange={set("password")} error={errors.password} />
        <Field icon={<Lock className="h-4 w-4" />} type="password" placeholder="Confirm password" value={f.confirm} onChange={set("confirm")} error={errors.confirm} />
        <button disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-primary font-semibold text-primary-foreground hover:glow-primary disabled:opacity-70">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Create Account
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">Already have an account? <Link to="/" className="font-semibold text-primary hover:underline">Sign in</Link></p>
    </AuthLayout>
  );
}
