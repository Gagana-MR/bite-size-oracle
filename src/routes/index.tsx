import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AlertCircle, Flame, Gauge, Loader2, ScanLine, Scale, Upload, UtensilsCrossed, X } from "lucide-react";
import { predictFood, validateImage, type Prediction } from "@/lib/predict";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NutriVision AI — Food Recognition & Calorie Estimator" },
      { name: "description", content: "Upload a food photo and get the dish, portion size and calories instantly." },
      { property: "og:title", content: "NutriVision AI — Food Recognition & Calorie Estimator" },
      { property: "og:description", content: "Upload a food photo and get the dish, portion size and calories instantly." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Analyzer,
});

function Analyzer() {
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Prediction | null>(null);
  const [drag, setDrag] = useState(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setResult(null);
    const invalid = validateImage(file);
    if (invalid) { setError(invalid); return; }
    setError(null);
    setPreview(URL.createObjectURL(file));
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    try {
      setResult(await predictFood(file, ctrl.signal));
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError((e as Error).message);
    } finally {
      if (abortRef.current === ctrl) setLoading(false);
    }
  }

  function reset() {
    abortRef.current?.abort();
    setPreview(null); setResult(null); setError(null); setLoading(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <main className="min-h-screen bg-hero px-4 py-12 md:py-20">
      <div className="mx-auto max-w-3xl">
        <header className="mb-10 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary glow-primary">
            <ScanLine className="h-6 w-6" />
          </div>
          <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">
            Nutri<span className="text-gradient">Vision</span> AI
          </h1>
          <p className="mt-3 text-muted-foreground">Snap your plate. Get the dish, portion and calories.</p>
        </header>

        <section className="glass rounded-3xl p-6 md:p-8">
          {!preview ? (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
              className={`flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-16 transition-all ${drag ? "border-primary bg-primary/10" : "border-border hover:border-primary/60 hover:bg-primary/5"}`}
            >
              <Upload className="h-10 w-10 text-primary" />
              <span className="text-lg font-semibold">Upload a food photo</span>
              <span className="text-sm text-muted-foreground">Drag & drop or click · JPG, PNG, WEBP up to 10 MB</span>
            </button>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="relative overflow-hidden rounded-2xl">
                <img src={preview} alt="Uploaded food" className="aspect-square w-full object-cover" />
                {loading && <div className="scan-line absolute inset-x-0 h-1" />}
                <button onClick={reset} aria-label="Remove image" className="absolute right-3 top-3 rounded-full bg-background/80 p-2 hover:bg-background">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-col justify-center">
                {loading && (
                  <div className="flex flex-col items-center gap-3 text-center" role="status">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                    <p className="font-semibold">Analyzing your food…</p>
                    <p className="text-sm text-muted-foreground">Our AI is identifying the dish and estimating calories.</p>
                  </div>
                )}

                {result && !loading && (
                  <div className="space-y-4 animate-in fade-in duration-500">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-muted-foreground">Recognized as</p>
                      <h2 className="font-display text-3xl font-bold capitalize">{result.food.replace(/_/g, " ")}</h2>
                    </div>
                    <Stat icon={<Flame className="h-5 w-5" />} label="Estimated calories" value={result.calories !== null ? `${Math.round(result.calories)} kcal` : "—"} highlight />
                    <Stat icon={<Scale className="h-5 w-5" />} label="Estimated portion" value={result.grams !== null ? `${Math.round(result.grams)} g` : "—"} />
                    <Stat icon={<Gauge className="h-5 w-5" />} label="Confidence" value={result.confidence !== null ? `${result.confidence}%` : "—"} />
                    {result.confidence !== null && (
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div className="h-full bg-gradient-brand" style={{ width: `${Math.min(result.confidence, 100)}%` }} />
                      </div>
                    )}
                  </div>
                )}

                {error && !loading && <ErrorBox message={error} onRetry={reset} />}
              </div>
            </div>
          )}

          {error && !preview && <div className="mt-4"><ErrorBox message={error} onRetry={reset} /></div>}

          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
        </section>

        <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <UtensilsCrossed className="h-3.5 w-3.5" /> Estimates are approximate and not medical advice.
        </p>
      </div>
    </main>
  );
}

function Stat({ icon, label, value, highlight }: { icon: React.ReactNode; label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-card/60 px-4 py-3">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className={highlight ? "text-secondary" : "text-primary"}>{icon}</span>{label}
      </span>
      <span className={`font-display text-lg font-bold ${highlight ? "text-secondary" : ""}`}>{value}</span>
    </div>
  );
}

function ErrorBox({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4">
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
      <div className="flex-1">
        <p className="text-sm font-medium">{message}</p>
        <button onClick={onRetry} className="mt-2 text-sm font-semibold text-primary hover:underline">Try another image</button>
      </div>
    </div>
  );
}
