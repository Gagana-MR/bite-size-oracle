import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { KeyRound, Loader2, Phone, User } from "lucide-react";
import { Field } from "@/components/AuthLayout";
import { Button } from "@/components/ui/button";
import { normalizePhone, sendPhoneOtp, verifyPhoneOtp } from "@/lib/phone-auth";

export function PhoneAuthForm({ registration = false }: { registration?: boolean }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((remaining) => remaining - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function send() {
    if (registration && !name.trim()) { setError("Enter your full name."); return; }
    const normalized = normalizePhone(phone);
    if (!normalized) { setError("Include your country code, such as +91, before your phone number."); return; }
    setLoading(true); setError(undefined);
    try {
      await sendPhoneOtp(normalized, registration ? name.trim() : undefined);
      setPhone(normalized); setSent(true); setCooldown(60);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Could not send your code. Please try again.";
      setError(/phone.*disabled|unsupported.*phone|sms.*provider/i.test(message) ? "Phone verification is not available yet. Please try again once SMS service is enabled." : message);
    } finally { setLoading(false); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!sent) { await send(); return; }
    setLoading(true); setError(undefined);
    try {
      await verifyPhoneOtp(phone, code);
      await navigate({ to: "/home" });
    } catch (e) { setError(e instanceof Error ? e.message : "Verification failed. Please try again."); }
    finally { setLoading(false); }
  }

  return (
    <>
      <h2 className="text-center font-display text-3xl font-bold">{sent ? "Verify your phone" : registration ? "Create Account" : "Phone sign in"}</h2>
      <p className="mt-2 text-center text-sm text-muted-foreground">{sent ? `Enter the code sent to ${phone}.` : "Use your phone number to receive a verification code."}</p>
      <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
        {!sent && registration && <Field icon={<User className="h-4 w-4" />} aria-label="Full name" placeholder="Full name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} disabled={loading} />}
        {!sent && <Field icon={<Phone className="h-4 w-4" />} aria-label="Phone number" type="tel" autoComplete="tel" placeholder="Phone number with country code" value={phone} onChange={(e) => setPhone(e.target.value)} disabled={loading} />}
        {sent && <Field icon={<KeyRound className="h-4 w-4" />} aria-label="Verification code" inputMode="numeric" autoComplete="one-time-code" maxLength={8} placeholder="SMS verification code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} disabled={loading} />}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button disabled={loading} className="h-12 w-full rounded-xl bg-gradient-primary font-semibold text-primary-foreground hover:glow-primary">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}{loading ? "Please wait…" : sent ? "Verify and continue" : "Send verification code"}
        </Button>
        {sent && <div className="flex flex-wrap justify-between gap-2">
          <Button type="button" variant="link" disabled={loading || cooldown > 0} onClick={send}>{cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}</Button>
          <Button type="button" variant="link" disabled={loading} onClick={() => { setSent(false); setCode(""); setError(undefined); }}>Change number</Button>
        </div>}
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">{registration ? "Already have an account?" : "New here?"} <Link to={registration ? "/phone-login" : "/register"} className="font-semibold text-primary hover:underline">{registration ? "Sign in with phone" : "Create Account"}</Link></p>
      <p className="mt-3 text-center text-sm"><Link to="/" className="font-semibold text-primary hover:underline">Email sign in</Link></p>
    </>
  );
}