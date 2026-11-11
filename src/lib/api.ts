export type Prediction = {
  food: string;
  grams: number | null;
  calories: number | null;
  confidence: number | null; // 0–100
  caloriesPer100g?: number | null;
  servingSize?: string | null;
  message?: string | null;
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
  if (data["success"] === false) {
    const msg = typeof data["message"] === "string" && data["message"] ? data["message"] : null;
    throw new Error(msg ?? "The AI couldn't analyze this image. Try a clearer photo of food.");
  }
  const food = (data["food_name"] ?? data["food"] ?? data["label"] ?? data["name"] ?? data["class"]) as string | undefined;
  if (!food || typeof food !== "string") throw new Error("The server response did not include a food name.");
  let confidence = num(data["confidence"] ?? data["score"] ?? data["probability"]);
  if (confidence !== null && confidence <= 1) confidence = confidence * 100;
  return {
    food,
    grams: num(data["estimated_grams"] ?? data["portion_grams"] ?? data["portion_g"] ?? data["grams"] ?? data["portion"] ?? data["weight"]),
    calories: num(data["calories"] ?? data["estimated_calories"] ?? data["kcal"]),
    confidence: confidence === null ? null : Math.round(confidence * 10) / 10,
    caloriesPer100g: num(data["calories_per_100g"]),
    servingSize: typeof data["serving_size"] === "string" && data["serving_size"] ? data["serving_size"] : num(data["serving_size"]) !== null ? String(data["serving_size"]) : null,
    message: typeof data["message"] === "string" ? data["message"] : null,
    details: responseDetails(data),
  };
}

const PRIMARY_FIELDS = new Set(["success", "message", "estimated_grams", "calories_per_100g", "serving_size", "food_name", "food", "label", "name", "class", "portion_grams", "portion_g", "grams", "portion", "weight", "calories", "estimated_calories", "kcal", "confidence", "score", "probability"]);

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

/** Fire-and-forget ping so a sleeping Render server starts waking up early. Never blocks or fails analysis. */
export function warmUpServer(): void {
  try { void fetch(`${getApiUrl()}/health`, { method: "GET" }).catch(() => undefined); } catch { /* ignore */ }
}

export const TIMEOUT_MESSAGE = "The AI service is taking longer than expected. Please try again.";
export const OFFLINE_MESSAGE = "Unable to connect to the food analysis server. Please try again shortly.";
export const BUSY_MESSAGE = "The AI service is temporarily busy. Please try again in a moment.";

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
  const timeout = setTimeout(() => controller.abort(new Error(TIMEOUT_MESSAGE)), 180_000);
  try {
    res = await fetch(`${getApiUrl()}/predict`, { method: "POST", body: form, signal: controller.signal });
  } catch (e) {
    if (!signal?.aborted && controller.signal.aborted) throw controller.signal.reason;
    if ((e as Error).name === "AbortError") throw e;
    throw new Error(OFFLINE_MESSAGE);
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
    const rawDetail = body["detail"] ?? body["message"] ?? body["error"];
    const detail = typeof rawDetail === "string" && rawDetail.length < 300 ? rawDetail : null;
    if (res.status === 400 || res.status === 415 || res.status === 422)
      throw new Error(detail ?? "That image couldn't be processed. Try a clearer photo of food.");
    if (res.status === 429 || res.status === 503)
      throw new Error(detail ? `${BUSY_MESSAGE} (${detail})` : BUSY_MESSAGE);
    if (res.status === 502 || res.status === 504)
      throw new Error(OFFLINE_MESSAGE);
    throw new Error(detail ?? `Analysis failed (error ${res.status}). Please try again.`);
  }
  if (!body || typeof body !== "object" || Array.isArray(body) || !Object.keys(body).length) throw new Error("The analysis server returned an empty response. Please try again.");
  return normalizePrediction(body);
}
