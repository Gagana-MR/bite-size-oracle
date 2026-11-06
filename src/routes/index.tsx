import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout, Field } from "@/components/AuthLayout";
import { isValidEmail, signIn } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sign in — NutriVision AI" },
      { name: "description", content: "Sign in to NutriVision AI for AI food recognition and calorie estimation." },
      { property: "og:title", content: "Sign in — NutriVision AI" },
      { property: "og:description", content: "Smart food recognition. Smarter nutrition." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!email) errs.email = "Email is required.";
    else if (!isValidEmail(email)) errs.email = "Enter a valid email address.";
    if (!password) errs.password = "Password is required.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      const u = await signIn(email.trim(), password);
      toast.success(`Welcome back, ${u.name}!`);
      navigate({ to: "/home" });
    } catch {
      toast.error("Sign in failed. Please try again.");
    } finally { setLoading(false); }
  }

  return (
    <AuthLayout>
      <h2 className="text-center font-display text-3xl font-bold">Welcome Back</h2>
      <p className="mt-2 text-center text-sm text-muted-foreground">Sign in to continue your nutrition journey.</p>
      <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
        <Field icon={<Mail className="h-4 w-4" />} type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} autoComplete="email" />
        <Field icon={<Lock className="h-4 w-4" />} type={show ? "text" : "password"} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} autoComplete="current-password"
          {...{ right: <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="text-muted-foreground hover:text-foreground">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button> }} />
        <div className="flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-muted-foreground">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-primary" /> Remember me
          </label>
          <Link to="/forgot-password" className="font-medium text-primary hover:underline">Forgot password?</Link>
        </div>
        <button disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-primary font-semibold text-primary-foreground transition-all hover:glow-primary disabled:opacity-70">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} {loading ? "Signing in…" : "Sign In"}
        </button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />OR<span className="h-px flex-1 bg-border" /></div>
      <button onClick={() => toast.info("Google sign-in will be available once a login service is connected.")}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-border bg-card/60 font-medium transition-colors hover:bg-muted">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden><path fill="currentColor" d="M21.35 11.1H12v2.98h5.35c-.23 1.4-1.66 4.1-5.35 4.1-3.22 0-5.85-2.67-5.85-5.96S8.78 6.26 12 6.26c1.83 0 3.06.78 3.76 1.45l2.56-2.47C16.7 3.72 14.56 2.8 12 2.8 6.92 2.8 2.8 6.92 2.8 12s4.12 9.2 9.2 9.2c5.31 0 8.83-3.73 8.83-8.99 0-.6-.07-1.06-.15-1.51z" /></svg>
        Continue with Google
      </button>
      <p className="mt-6 text-center text-sm text-muted-foreground">New here? <Link to="/register" className="font-semibold text-primary hover:underline">Create Account</Link></p>
      <p className="mt-3 text-center text-sm"><Link to="/phone-login" className="font-semibold text-primary hover:underline">Sign in with phone</Link></p>
    </AuthLayout>
  );
}
