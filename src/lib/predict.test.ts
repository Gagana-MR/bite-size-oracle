import { describe, it, expect, vi, afterEach } from "vitest";
import { normalizePrediction, validateImage, predictFood, getApiUrl } from "./api";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.useRealTimers(); });

describe("predict", () => {
  it("converts 0-1 confidence to percent", () => {
    expect(normalizePrediction({ food_name: "Pizza", confidence: 0.92, calories: 285, portion_grams: 120 })).toEqual({
      food: "Pizza", grams: 120, calories: 285, confidence: 92, details: [],
    });
  });
  it("rejects response without food name", () => {
    expect(() => normalizePrediction({ calories: 100 })).toThrow();
  });
  it("rejects non-image files", () => {
    expect(validateImage(new File(["x"], "a.pdf", { type: "application/pdf" }))).not.toBeNull();
  });
  it("posts the image as multipart field file to the deployed predict endpoint", async () => {
    vi.stubEnv("VITE_API_URL", "");
    const file = new File(["image"], "food.jpg", { type: "image/jpeg" });
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ food_name: "Pizza", calories: 285 })));
    vi.stubGlobal("fetch", fetcher);
    await predictFood(file);
    expect(fetcher.mock.calls[0]?.[0]).toBe("https://food-calorie-backend-jy7p.onrender.com/predict");
    const request = fetcher.mock.calls[0]?.[1] as RequestInit;
    expect(request.method).toBe("POST");
    expect((request.body as FormData).get("file")).toBe(file);
    expect(request.headers).toBeUndefined();
  });
  it("uses VITE_API_URL when configured", () => {
    vi.stubEnv("VITE_API_URL", "https://example.com/");
    expect(getApiUrl()).toBe("https://example.com");
  });
  it("preserves additional response values without inventing nutrition", () => {
    expect(normalizePrediction({ food_name: "Pizza", nutrients: { protein_g: 12 } }).details).toEqual([{ label: "nutrients · protein g", value: "12" }]);
  });
  it.each([429, 503])("shows the backend error and retry guidance for temporary %i responses", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ detail: "AI temporarily unavailable" }), { status })));
    await expect(predictFood(new File(["image"], "food.jpg", { type: "image/jpeg" }))).rejects.toThrow("AI temporarily unavailable Please wait a moment and try again.");
  });
  it("waits 180 seconds before timing out", async () => {
    vi.useFakeTimers();
    const requestSignals: AbortSignal[] = [];
    vi.stubGlobal("fetch", vi.fn((_url: string, init: RequestInit) => new Promise((_resolve, reject) => {
      const signal = init.signal as AbortSignal;
      requestSignals.push(signal);
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    })));
    const prediction = predictFood(new File(["image"], "food.jpg", { type: "image/jpeg" }));
    const rejection = expect(prediction).rejects.toThrow("Analysis timed out after 180 seconds");
    await vi.advanceTimersByTimeAsync(179_999);
    expect(requestSignals[0]?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await rejection;
  });
  it("rejects invalid uploads before contacting the backend", async () => {
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    await expect(predictFood(new File(["x"], "a.pdf", { type: "application/pdf" }))).rejects.toThrow();
    expect(fetcher).not.toHaveBeenCalled();
  });
});
