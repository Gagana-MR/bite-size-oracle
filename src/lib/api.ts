export type Prediction = {
  food: string;
  grams: number | null;
  calories: number | null;
  confidence: number | null; // 0–100
  details?: { label: string; value: string }[];
};

export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_BYTES = 10 * 1024 * 1024;

export function validateImage(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) return "Please upload a JPG, PNG or WEBP image.";
  if (file.size > MAX_BYTES) return "Image is too large. Maximum size is 10 MB.";
  return null;
}

function num(v: unknown): number | null {
  const n = typeof v === "string" ? parseFloat(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
}

/** Accepts common FastAPI response shapes and normalizes them. */
export function normalizePrediction(data: Record<string, unknown>): Prediction {
  const food = (data["food_name"] ?? data["food"] ?? data["label"] ?? data["name"] ?? data["class"]) as string | undefined;
  if (!food || typeof food !== "string") throw new Error("The server response did not include a food name.");
  let confidence = num(data["confidence"] ?? data["score"] ?? data["probability"]);
  if (confidence !== null && confidence <= 1) confidence = confidence * 100;
  return {
    food,
    grams: num(data["portion_grams"] ?? data["portion_g"] ?? data["grams"] ?? data["portion"] ?? data["weight"]),
    calories: num(data["calories"] ?? data["estimated_calories"] ?? data["kcal"]),
    confidence: confidence === null ? null : Math.round(confidence * 10) / 10,
    details: responseDetails(data),
  };
}

const PRIMARY_FIELDS = new Set(["food_name", "food", "label", "name", "class", "portion_grams", "portion_g", "grams", "portion", "weight", "calories", "estimated_calories", "kcal", "confidence", "score", "probability"]);

function responseDetails(data: Record<string, unknown>, prefix = ""): { label: string; value: string }[] {
  return Object.entries(data).flatMap(([key, value]) => {
    if ((!prefix && PRIMARY_FIELDS.has(key)) || value == null) return [];
    const label = `${prefix}${key.replace(/_/g, " ")}`;
    if (typeof value === "object" && !Array.isArray(value)) return responseDetails(value as Record<string, unknown>, `${label} · `);
    if (typeof value === "string" || typeof value === "number") return [{ label, value: String(value) }];
    return [];
  });
}

export const DEFAULT_API_URL = "https://food-calorie-backend-jy7p.onrender.com";

export function getApiUrl(): string {
  const url = (import.meta.env["VITE_API_URL"] as string | undefined) || DEFAULT_API_URL;
  return url.replace(/\/+$/, "");
}

export async function predictFood(file: File, signal?: AbortSignal): Promise<Prediction> {
  const invalid = validateImage(file);
  if (invalid) throw new Error(invalid);
  const form = new FormData();
  form.append("file", file);
  let res: Response;
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener("abort", abort, { once: true });
  const timeout = setTimeout(() => controller.abort(new Error("Analysis timed out after 180 seconds. The food service may still be processing; please try again.")), 180_000);
  try {
    res = await fetch(`${getApiUrl()}/predict`, { method: "POST", body: form, signal: controller.signal });
  } catch (e) {
    if (!signal?.aborted && controller.signal.aborted) throw controller.signal.reason;
    if ((e as Error).name === "AbortError") throw e;
    throw new Error("Couldn't reach the analysis server. Check your connection and try again.");
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abort);
  }
  let body: Record<string, unknown> = {};
  try {
    body = await res.json();
  } catch {
    /* non-JSON */
  }
  if (!res.ok) {
    const detail = typeof body["detail"] === "string" ? body["detail"] : null;
    if (res.status === 400 || res.status === 415 || res.status === 422)
      throw new Error(detail ?? "That image couldn't be processed. Try a clearer photo of food.");
    if (res.status === 429 || res.status === 503)
      throw new Error(`${detail ?? `The AI service is temporarily unavailable (error ${res.status}).`} Please wait a moment and try again.`);
    throw new Error(detail ?? `Analysis failed (error ${res.status}). Please try again.`);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("The analysis server returned an unexpected response. Please try again.");
  return normalizePrediction(body);
}
