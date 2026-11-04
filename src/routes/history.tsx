import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { History, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { clearHistory, getHistory, type HistoryItem } from "@/lib/history";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Past history — NutriVision AI" },
      { name: "description", content: "See all the foods you've scanned and their calories." },
      { property: "og:title", content: "Past history — NutriVision AI" },
      { property: "og:description", content: "Your past food scans and calories." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <AppShell title="Past history">{() => <HistoryList />}</AppShell>,
});

function HistoryList() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  useEffect(() => setItems(getHistory()), []);

  if (!items.length)
    return (
      <div className="glass mx-auto max-w-md rounded-3xl p-10 text-center">
        <History className="mx-auto h-10 w-10 text-primary" />
        <p className="mt-3 font-semibold">No scans yet</p>
        <p className="mt-1 text-sm text-muted-foreground">Your analyzed foods will appear here.</p>
        <Link to="/home" className="mt-5 inline-block rounded-xl bg-gradient-primary px-5 py-2.5 font-semibold text-primary-foreground">Scan food</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Past history</h1>
        <button onClick={() => { if (confirm("Clear all history?")) { clearHistory(); setItems([]); } }} className="flex items-center gap-1 text-sm text-destructive hover:underline">
          <Trash2 className="h-4 w-4" /> Clear
        </button>
      </div>
      {items.map((h) => (
        <div key={h.id} className="glass flex items-center gap-4 rounded-2xl p-3">
          {h.image ? <img src={h.image} alt={h.food} className="h-16 w-16 rounded-xl object-cover" /> : <div className="h-16 w-16 rounded-xl bg-muted" />}
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold capitalize">{h.food.replace(/_/g, " ")}</p>
            <p className="text-xs text-muted-foreground">{new Date(h.date).toLocaleString()}{h.grams !== null && ` · ${Math.round(h.grams)} g`}{h.confidence !== null && ` · ${h.confidence}%`}</p>
          </div>
          <p className="font-display font-bold text-secondary">{h.calories !== null ? `${Math.round(h.calories)} kcal` : "—"}</p>
        </div>
      ))}
    </div>
  );
}
