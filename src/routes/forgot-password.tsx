import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { AuthLayout, Field } from "@/components/AuthLayout";
import { isValidEmail } from "@/lib/auth";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset password — NutriVision AI" },
      { name: "description", content: "Reset your NutriVision AI password." },
      { property: "og:title", content: "Reset password — NutriVision AI" },
      { property: "og:description", content: "Get a link to reset your NutriVision AI password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Forgot,
});

function Forgot() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValidEmail(email)) return setError("Enter a valid email address.");
    setError(undefined); setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    setLoading(false); setSent(true);
  }

  return (
    <AuthLayout>
      <h2 className="text-center font-display text-3xl font-bold">Forgot Password</h2>
      {sent ? (
        <div className="mt-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-secondary" />
          <p className="mt-3 text-sm text-muted-foreground">Demo mode: once a login service is connected, a reset link will be emailed to <b className="text-foreground">{email}</b>.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
          <p className="text-center text-sm text-muted-foreground">Enter your email and we'll send you a reset link.</p>
          <Field icon={<Mail className="h-4 w-4" />} type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
          <button disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-primary font-semibold text-primary-foreground hover:glow-primary disabled:opacity-70">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />} Send reset link
          </button>
        </form>
      )}
      <p className="mt-6 text-center text-sm"><Link to="/" className="font-semibold text-primary hover:underline">Back to sign in</Link></p>
    </AuthLayout>
  );
}
