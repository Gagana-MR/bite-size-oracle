import { useState } from "react";
import { Eye, EyeOff, Lock, Phone } from "lucide-react";
import { Field } from "@/components/AuthLayout";
import { Button } from "@/components/ui/button";
import { loginFormSchema } from "@/lib/account-form";

export function PhoneAuthForm() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const result = loginFormSchema.safeParse({ phone, password });
    const nextErrors: Record<string, string> = {};
    if (!result.success) for (const issue of result.error.issues) nextErrors[String(issue.path[0])] = issue.message;
    setErrors(nextErrors);
    setSubmitted(result.success);
  }

  return (
    <>
      <h2 className="text-center font-display text-3xl font-bold">Welcome Back</h2>
      <p className="mt-2 text-center text-sm text-muted-foreground">Sign in with your phone number.</p>
      <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
        <Field icon={<Phone className="h-4 w-4" />} aria-label="Phone number" type="tel" autoComplete="tel" placeholder="Phone number with country code" value={phone} onChange={(e) => { setPhone(e.target.value); setSubmitted(false); }} error={errors["phone"]} />
        <Field icon={<Lock className="h-4 w-4" />} aria-label="Password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => { setPassword(e.target.value); setSubmitted(false); }} error={errors["password"]}
          right={<Button type="button" variant="ghost" size="icon" aria-label={showPassword ? "Hide password" : "Show password"} title={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff /> : <Eye />}</Button>} />
        <Button className="h-12 w-full rounded-xl bg-gradient-primary font-semibold text-primary-foreground hover:glow-primary">
          Sign In
        </Button>
        {submitted && <p role="status" className="text-center text-sm text-muted-foreground">Preview only — sign-in is not connected.</p>}
      </form>
    </>
  );
}
