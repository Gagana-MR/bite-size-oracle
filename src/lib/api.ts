export type Prediction = {
  food: string;
  grams: number | null;
  calories: number | null;
  confidence: number | null; // 0–100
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
  };
}

export const DEFAULT_API_URL = "https://food-calorie-backend-jy7p.onrender.com";

export function getApiUrl(): string {
  const url = (import.meta.env["VITE_API_URL"] as string | undefined) || DEFAULT_API_URL;
  return url.replace(/\/+$/, "");
}

export async function predictFood(file: File, signal?: AbortSignal): Promise<Prediction> {
  const form = new FormData();
  form.append("file", file);
  let res: Response;
  try {
    res = await fetch(`${getApiUrl()}/predict`, { method: "POST", body: form, signal: signal ?? null });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new Error("Couldn't reach the analysis server. Check your connection and try again.");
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
    throw new Error(detail ?? `Analysis failed (error ${res.status}). Please try again.`);
  }
  return normalizePrediction(body);
}
