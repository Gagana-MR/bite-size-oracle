import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Camera, Flame, Gauge, ImageUp, Lightbulb, Loader2, Minus, Plus, Scale, Search, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AppShell } from "@/components/AppShell";
import { predictFood, validateImage, warmUpServer, type Prediction } from "@/lib/api";
import { CATEGORIES, FOODS, suggestionsFor, type Food } from "@/lib/foods";
import { getRecipe, scaleQty } from "@/lib/recipes";
import { addHistory, makeThumb, todayCalories } from "@/lib/history";

export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [
      { title: "Home — NutriVision AI" },
      { name: "description", content: "Scan your food, browse calories and servings, and get smart suggestions." },
      { property: "og:title", content: "Home — NutriVision AI" },
      { property: "og:description", content: "Scan your food and track calories with AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <AppShell>{(user) => <HomeContent name={user.name} goal={user.goal} />}</AppShell>,
});

function HomeContent({ name, goal }: { name: string; goal: number }) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const loadingRef = useRef(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Prediction | null>(null);
  const [consumed, setConsumed] = useState(0);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Food | null>(null);
  const [showTips, setShowTips] = useState(true);

  useEffect(() => { setConsumed(todayCalories()); warmUpServer(); }, []);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function handleFile(file: File | undefined) {
    if (!file || loadingRef.current) return;
    abortRef.current?.abort();
    setLoading(false);
    setResult(null);
    const invalid = validateImage(file);
    if (invalid) { setError(invalid); return; }
    setError(null);
    setPreview(URL.createObjectURL(file));
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true); loadingRef.current = true;
    try {
      const r = await predictFood(file, ctrl.signal);
      if (ctrl.signal.aborted || abortRef.current !== ctrl) return;
      setResult(r);
      const image = await makeThumb(file);
      if (ctrl.signal.aborted || abortRef.current !== ctrl) return;
      addHistory({ ...r, image });
      setConsumed(todayCalories());
      setShowTips(true);
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError((e as Error).message);
    } finally {
      if (abortRef.current === ctrl) { setLoading(false); loadingRef.current = false; }
    }
  }

  function reset() {
    abortRef.current?.abort();
    setPreview(null); setResult(null); setError(null); setLoading(false); loadingRef.current = false;
    if (cameraRef.current) cameraRef.current.value = "";
    if (fileRef.current) fileRef.current.value = "";
  }

  const foods = useMemo(() => FOODS.filter((f) => (cat === "All" || f.category === cat) && f.name.toLowerCase().includes(q.toLowerCase())), [cat, q]);
  const pct = Math.min(100, (consumed / goal) * 100);
  const tips = suggestionsFor(result?.calories ?? null, consumed, goal);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Hello,</p>
          <h1 className="font-display text-3xl font-bold capitalize">{name} 👋</h1>
        </div>
        <div className="glass min-w-60 rounded-2xl p-4">
          <div className="flex justify-between text-sm"><span className="text-muted-foreground">Today</span><span className="font-semibold">{Math.round(consumed)} / {goal} kcal</span></div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-gradient-brand transition-all" style={{ width: `${pct}%` }} /></div>
        </div>
      </div>

      {/* Scanner */}
      <section className="glass rounded-3xl p-6 md:p-8">
        <h2 className="mb-4 font-display text-xl font-bold">Scan your food</h2>
        {!preview ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-border px-6 py-12 text-center">
            <ImageUp className="h-10 w-10 text-primary" />
            <p className="text-sm text-muted-foreground">Take a photo or choose one · JPG, PNG, WEBP up to 10 MB</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button onClick={() => cameraRef.current?.click()} className="flex h-12 items-center gap-2 rounded-xl bg-gradient-primary px-6 font-semibold text-primary-foreground hover:glow-primary">
                <Camera className="h-5 w-5" /> Camera
              </button>
              <button onClick={() => fileRef.current?.click()} className="flex h-12 items-center gap-2 rounded-xl border border-border bg-card/60 px-6 font-semibold hover:bg-muted">
                <ImageUp className="h-5 w-5" /> Choose file
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="relative overflow-hidden rounded-2xl">
              <img src={preview} alt="Uploaded food" className="aspect-square w-full object-cover" />
              {loading && <div className="scan-line absolute inset-x-0 h-1" />}
              <button onClick={reset} aria-label="Remove image" className="absolute right-3 top-3 rounded-full bg-background/80 p-2 hover:bg-background"><X className="h-4 w-4" /></button>
            </div>
            <div className="flex flex-col justify-center">
              {loading && <LoadingStatus />}
              {result && !loading && (
                <div className="space-y-4 animate-in fade-in duration-500">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground">Recognized as</p>
                    <h3 className="font-display text-3xl font-bold capitalize">{result.food.replace(/_/g, " ")}</h3>
                  </div>
                  <Stat icon={<Flame className="h-5 w-5" />} label="Estimated calories" value={result.calories !== null ? `${Math.round(result.calories)} kcal` : "—"} highlight />
                  <Stat icon={<Scale className="h-5 w-5" />} label="Estimated portion" value={result.grams !== null ? `${Math.round(result.grams)} g` : "—"} />
                  {result.caloriesPer100g != null && <Stat icon={<Flame className="h-5 w-5" />} label="Calories per 100 g" value={`${Math.round(result.caloriesPer100g)} kcal`} />}
                  {result.servingSize && <Stat icon={<Scale className="h-5 w-5" />} label="Serving size" value={result.servingSize} />}
                  <Stat icon={<Gauge className="h-5 w-5" />} label="Confidence" value={result.confidence !== null ? `${result.confidence}%` : "—"} />
                  {result.details?.map((detail) => <Stat key={detail.label} icon={<Scale className="h-5 w-5" />} label={detail.label} value={detail.value} />)}
                  <button onClick={reset} className="text-sm font-semibold text-primary hover:underline">Scan another</button>
                </div>
              )}
              {error && !loading && <ErrorBox message={error} onRetry={reset} />}
            </div>
          </div>
        )}
        {error && !preview && <div className="mt-4"><ErrorBox message={error} onRetry={reset} /></div>}
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
      </section>

      {/* Food options */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold">Food guide</h2>
          <label className="flex h-10 items-center gap-2 rounded-xl border border-border bg-card/60 px-3 focus-within:border-primary">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search foods" className="w-40 bg-transparent text-sm outline-none" />
          </label>
        </div>
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${cat === c ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/70"}`}>{c}</button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {foods.map((f) => (
            <button key={f.name} onClick={() => setSelected(f)} className="glass rounded-2xl p-4 text-left transition-all hover:-translate-y-1 hover:border-primary/50">
              <div className="text-3xl">{f.emoji}</div>
              <p className="mt-2 font-semibold">{f.name}</p>
              <p className="text-xs text-muted-foreground">{f.serving} · {f.grams} g</p>
              <p className="mt-2 font-display font-bold text-secondary">{f.calories} kcal</p>
            </button>
          ))}
          {!foods.length && <p className="col-span-full text-sm text-muted-foreground">No foods match your search.</p>}
        </div>
      </section>

      {/* Suggestion window */}
      {showTips ? (
        <aside className="glass fixed bottom-4 right-4 z-20 w-[calc(100%-2rem)] max-w-sm rounded-2xl p-5 animate-in slide-in-from-bottom-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display font-bold"><Lightbulb className="h-5 w-5 text-secondary" /> Suggestions</h3>
            <button onClick={() => setShowTips(false)} aria-label="Close suggestions" className="rounded-full p-1 hover:bg-muted"><X className="h-4 w-4" /></button>
          </div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {tips.map((t) => <li key={t} className="flex gap-2"><span className="text-secondary">•</span>{t}</li>)}
          </ul>
        </aside>
      ) : (
        <button onClick={() => setShowTips(true)} aria-label="Open suggestions" className="fixed bottom-4 right-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-primary text-primary-foreground glow-primary">
          <Lightbulb className="h-6 w-6" />
        </button>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="border-border bg-card">
          {selected && (
            <>
              <DialogHeader><DialogTitle className="flex items-center gap-3 font-display text-2xl"><span className="text-4xl">{selected.emoji}</span>{selected.name}</DialogTitle></DialogHeader>
              <p className="text-sm text-muted-foreground">{selected.category} · Serving: {selected.serving} ({selected.grams} g)</p>
              <div className="grid grid-cols-2 gap-3">
                {[["Calories", `${selected.calories} kcal`], ["Protein", `${selected.protein} g`], ["Carbs", `${selected.carbs} g`], ["Fat", `${selected.fat} g`], ["Fiber", `${selected.fiber} g`], ["Per 100 g", `${Math.round((selected.calories / selected.grams) * 100)} kcal`]].map(([l, v]) => (
                  <div key={l} className="rounded-xl bg-muted p-3"><p className="text-xs text-muted-foreground">{l}</p><p className="font-display text-lg font-bold">{v}</p></div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">That's about {Math.round((selected.calories / goal) * 100)}% of your daily {goal} kcal goal.</p>
              <RecipeBlock name={selected.name} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RecipeBlock({ name }: { name: string }) {
  const recipe = getRecipe(name);
  const [servings, setServings] = useState(recipe?.baseServings ?? 1);
  if (!recipe) return null;
  return (
    <div className="space-y-3 border-t border-border pt-3">
      <div className="flex items-center justify-between">
        <h4 className="font-display font-bold">How to make it <span className="text-xs font-normal text-muted-foreground">· {recipe.time}</span></h4>
        <div className="flex items-center gap-2" aria-label="Number of servings">
          <button onClick={() => setServings((s) => Math.max(1, s - 1))} aria-label="Fewer servings" className="rounded-full bg-muted p-1 hover:bg-muted/70"><Minus className="h-4 w-4" /></button>
          <span className="min-w-16 text-center text-sm font-semibold">{servings} serving{servings > 1 ? "s" : ""}</span>
          <button onClick={() => setServings((s) => Math.min(20, s + 1))} aria-label="More servings" className="rounded-full bg-muted p-1 hover:bg-muted/70"><Plus className="h-4 w-4" /></button>
        </div>
      </div>
      <ul className="grid gap-1 text-sm sm:grid-cols-2">
        {recipe.ingredients.map((i) => (
          <li key={i.item} className="flex justify-between rounded-lg bg-muted px-3 py-1.5"><span>{i.item}</span><span className="font-semibold">{scaleQty(i.qty, recipe.baseServings, servings)} {i.unit}</span></li>
        ))}
      </ul>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
        {recipe.steps.map((s) => <li key={s}>{s}</li>)}
      </ol>
    </div>
  );
}

const LOADING_STEPS = [
  { after: 0, text: "Connecting to food analysis server..." },
  { after: 8, text: "Waking up the AI service. Please wait..." },
  { after: 30, text: "AI is identifying your food..." },
  { after: 70, text: "Calculating estimated calories..." },
];

function LoadingStatus() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const started = Date.now();
    const id = setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);
  const step = [...LOADING_STEPS].reverse().find((s) => seconds >= s.after) ?? LOADING_STEPS[0]!;
  return (
    <div className="flex flex-col items-center gap-3 text-center" role="status" aria-live="polite">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p key={step.text} className="font-semibold animate-in fade-in duration-500">{step.text}</p>
      <p className="text-sm text-muted-foreground">This can take up to 3 minutes when the server is waking up. Please keep this page open.</p>
      <p className="text-xs text-muted-foreground">Waiting {seconds}s</p>
    </div>
  );
}

function Stat({ icon, label, value, highlight }: { icon: React.ReactNode; label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border bg-card/60 px-4 py-3">
      <span className="flex items-center gap-2 text-sm text-muted-foreground"><span className={highlight ? "text-secondary" : "text-primary"}>{icon}</span>{label}</span>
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
