import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarDays, Camera, Eye, EyeOff, Lock, Phone, User } from "lucide-react";
import { Field } from "@/components/AuthLayout";
import { Button } from "@/components/ui/button";
import { loginFormSchema, registerFormSchema } from "@/lib/account-form";

export function PhoneAuthForm({ registration = false }: { registration?: boolean }) {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [photo, setPhoto] = useState<File>();
  const [preview, setPreview] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!photo) { setPreview(""); return; }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const result = (registration ? registerFormSchema : loginFormSchema).safeParse({ name, age, phone, password });
    const nextErrors: Record<string, string> = {};
    if (!result.success) for (const issue of result.error.issues) nextErrors[String(issue.path[0])] = issue.message;
    setErrors(nextErrors);
    setSubmitted(result.success);
  }

  return (
    <>
      <h2 className="text-center font-display text-3xl font-bold">{registration ? "Create Account" : "Welcome Back"}</h2>
      <p className="mt-2 text-center text-sm text-muted-foreground">{registration ? "Your nutrition journey starts here." : "Sign in with your phone number."}</p>
      <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
        {registration && <>
          <div className="flex flex-col items-center gap-2">
            {preview && <img src={preview} alt="Selected profile photo" className="h-20 w-20 rounded-full object-cover" />}
            <input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Profile photo" className="hidden" onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
                setErrors((current) => ({ ...current, photo: "Choose a JPG, PNG, or WebP photo under 5 MB." }));
                event.target.value = ""; return;
              }
              setPhoto(file); setErrors((current) => ({ ...current, photo: "" })); setSubmitted(false);
            }} />
            <Button type="button" variant="outline" onClick={() => photoInput.current?.click()}><Camera />{photo ? "Change photo" : "Add profile photo"}</Button>
            {errors["photo"] && <p role="alert" className="text-xs text-destructive">{errors["photo"]}</p>}
          </div>
          <Field icon={<User className="h-4 w-4" />} aria-label="Name" placeholder="Name" autoComplete="name" maxLength={100} value={name} onChange={(e) => { setName(e.target.value); setSubmitted(false); }} error={errors["name"]} />
          <Field icon={<CalendarDays className="h-4 w-4" />} aria-label="Age" type="number" inputMode="numeric" placeholder="Age" value={age} onChange={(e) => { setAge(e.target.value); setSubmitted(false); }} error={errors["age"]} />
        </>}
        <Field icon={<Phone className="h-4 w-4" />} aria-label="Phone number" type="tel" autoComplete="tel" placeholder="Phone number with country code" value={phone} onChange={(e) => { setPhone(e.target.value); setSubmitted(false); }} error={errors["phone"]} />
        <Field icon={<Lock className="h-4 w-4" />} aria-label="Password" type={showPassword ? "text" : "password"} autoComplete={registration ? "new-password" : "current-password"} placeholder="Password" value={password} onChange={(e) => { setPassword(e.target.value); setSubmitted(false); }} error={errors["password"]}
          right={<Button type="button" variant="ghost" size="icon" aria-label={showPassword ? "Hide password" : "Show password"} title={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff /> : <Eye />}</Button>} />
        <Button className="h-12 w-full rounded-xl bg-gradient-primary font-semibold text-primary-foreground hover:glow-primary">
          {registration ? "Create Account" : "Sign In"}
        </Button>
        {submitted && <p role="status" className="text-center text-sm text-muted-foreground">{registration ? "Preview only — no account was created or details saved." : "Preview only — sign-in is not connected."}</p>}
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">{registration ? "Already have an account?" : "New here?"} <Link to={registration ? "/" : "/register"} className="font-semibold text-primary hover:underline">{registration ? "Sign In" : "Create Account"}</Link></p>
    </>
  );
}