import { useState, type ReactNode } from "react";
import { Eye, EyeOff, ScanLine, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-auth px-4 py-10">
      <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-500">
        <div className="mb-6 flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-card">
            <ScanLine className="h-7 w-7 text-secondary" />
          </div>
          <p className="font-display text-2xl font-bold tracking-tight">Plate <span className="text-secondary">Scout</span></p>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">AI food recognition & calorie guide</p>
        </div>
        <div className="auth-card rounded-3xl p-7 sm:p-8">
          <h1 className="text-center font-display text-3xl font-bold">{title}</h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">{subtitle}</p>
          {children}
        </div>
        <p className="mt-5 flex items-start justify-center gap-2 text-center text-xs text-muted-foreground">
          <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Demo only: accounts are saved in this browser and are not securely stored.
        </p>
      </div>
    </div>
  );
}

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string | undefined };

export function AuthField({ label, error, id, ...props }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <input id={id} aria-invalid={!!error} {...props}
        className={`auth-input h-12 w-full rounded-xl border px-3 text-sm outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/25 placeholder:text-muted-foreground ${error ? "border-destructive" : "border-border"}`} />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function PasswordField({ label, error, id, ...props }: FieldProps) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className={`auth-input flex items-center rounded-xl border pl-3 transition focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/25 ${error ? "border-destructive" : "border-border"}`}>
        <input id={id} aria-invalid={!!error} type={show ? "text" : "password"} {...props}
          className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        <Button type="button" variant="ghost" size="icon" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>
          {show ? <EyeOff /> : <Eye />}
        </Button>
      </div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function FormMessage({ kind, children }: { kind: "error" | "success"; children: ReactNode }) {
  return (
    <p role={kind === "error" ? "alert" : "status"}
      className={`rounded-xl border px-3 py-2.5 text-sm ${kind === "error" ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-secondary/40 bg-secondary/10 text-secondary"}`}>
      {children}
    </p>
  );
}
