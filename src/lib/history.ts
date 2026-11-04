export type HistoryItem = {
  id: string; food: string; grams: number | null; calories: number | null;
  confidence: number | null; date: string; image?: string | undefined;
};
const KEY = "nv_history";

export function getHistory(): HistoryItem[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
export function addHistory(item: Omit<HistoryItem, "id" | "date">) {
  const list = [{ ...item, id: crypto.randomUUID(), date: new Date().toISOString() }, ...getHistory()].slice(0, 50);
  try { localStorage.setItem(KEY, JSON.stringify(list)); }
  catch { localStorage.setItem(KEY, JSON.stringify(list.map(({ image: _i, ...r }) => r))); }
}
export function clearHistory() { localStorage.removeItem(KEY); }
export function todayCalories(): number {
  const d = new Date().toDateString();
  return getHistory().filter((h) => new Date(h.date).toDateString() === d).reduce((s, h) => s + (h.calories ?? 0), 0);
}

/** Shrinks an image to a small thumbnail data URL for history. */
export function makeThumb(file: File): Promise<string | undefined> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); const s = 160;
      const r = Math.max(s / img.width, s / img.height);
      c.width = s; c.height = s;
      c.getContext("2d")?.drawImage(img, (s - img.width * r) / 2, (s - img.height * r) / 2, img.width * r, img.height * r);
      resolve(c.toDataURL("image/jpeg", 0.7)); URL.revokeObjectURL(img.src);
    };
    img.onerror = () => resolve(undefined);
    img.src = URL.createObjectURL(file);
  });
}
