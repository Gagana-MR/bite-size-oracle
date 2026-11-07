import type { ReactNode } from "react";
import { Brain, Flame, ScanLine, Sparkles } from "lucide-react";
import hero from "@/assets/food-hero.jpg";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-hero lg:grid-cols-2">
      <section className="relative hidden flex-col justify-center gap-8 overflow-hidden p-12 lg:flex">
        <div className="relative mx-auto w-80">
          <div className="absolute -inset-6 rounded-full bg-gradient-brand opacity-30 blur-3xl" />
          <img src={hero} alt="Healthy food bowl" width={1024} height={1024} className="relative aspect-square w-full rounded-full object-cover ring-2 ring-primary/40" />
          <div className="scan-line absolute inset-x-6 h-1 rounded-full" />
        </div>
        <div className="mx-auto max-w-md animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h1 className="font-display text-5xl font-bold">Nutri<span className="text-gradient">Vision</span> AI</h1>
          <p className="mt-2 text-lg font-semibold text-secondary">Smart Food Recognition. Smarter Nutrition.</p>
          <p className="mt-3 text-muted-foreground">Discover what's on your plate with AI-powered food recognition and calorie estimation.</p>
          <ul className="mt-6 space-y-3">
            {[[ScanLine, "AI Food Recognition"], [Flame, "Instant Calorie Estimation"], [Brain, "Smart Nutrition Insights"]].map(([Icon, t]) => {
              const I = Icon as typeof ScanLine;
              return (
                <li key={t as string} className="glass flex items-center gap-3 rounded-xl px-4 py-3">
                  <I className="h-5 w-5 text-primary" /> <span className="font-medium">{t as string}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <section className="flex items-center justify-center p-4 py-12">
        <div className="glass w-full max-w-md rounded-3xl p-8 animate-in fade-in zoom-in-95 duration-500">
          <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary glow-primary">
            <Sparkles className="h-6 w-6" />
          </div>
          {children}
          <p className="mt-8 text-center text-xs text-muted-foreground">Your nutrition journey starts here.</p>
        </div>
      </section>
    </div>
  );
}

export function Field({ icon, error, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { icon: ReactNode; error?: string | undefined; right?: ReactNode }) {
  const { right, ...rest } = props as typeof props & { right?: ReactNode };
  return (
    <div>
      <div className={`flex items-center gap-2 rounded-xl border bg-input/40 px-3 transition-all focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30 ${error ? "border-destructive" : "border-border"}`}>
        <span className="text-muted-foreground">{icon}</span>
        <input {...rest} className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        {right}
      </div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}
