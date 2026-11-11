import { describe, it, expect, vi, afterEach } from "vitest";
import { normalizePrediction, validateImage, predictFood, getApiUrl } from "./api";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.useRealTimers(); });

describe("predict", () => {
  it("converts 0-1 confidence to percent", () => {
    expect(normalizePrediction({ food_name: "Pizza", confidence: 0.92, calories: 285, portion_grams: 120 })).toEqual({
      food: "Pizza", grams: 120, calories: 285, confidence: 92, caloriesPer100g: null, servingSize: null, message: null, details: [],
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
    await expect(predictFood(new File(["image"], "food.jpg", { type: "image/jpeg" }))).rejects.toThrow("The AI service is temporarily busy. Please try again in a moment. (AI temporarily unavailable)");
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
    const rejection = expect(prediction).rejects.toThrow("The AI service is taking longer than expected. Please try again.");
    await vi.advanceTimersByTimeAsync(179_999);
    expect(requestSignals[0]?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await rejection;
  });
  it("reads the real backend response fields", () => {
    expect(normalizePrediction({ success: true, food_name: "Pizza Margherita", estimated_grams: 400, calories: 980, calories_per_100g: 245, confidence: 95, serving_size: "400 g", message: "Food analysis completed successfully." })).toEqual({
      food: "Pizza Margherita", grams: 400, calories: 980, confidence: 95, caloriesPer100g: 245, servingSize: "400 g", message: "Food analysis completed successfully.", details: [],
    });
  });
  it("shows the backend message when success is false", () => {
    expect(() => normalizePrediction({ success: false, message: "No food detected in the image." })).toThrow("No food detected in the image.");
  });
  it("shows a connection message when the server can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(predictFood(new File(["image"], "food.jpg", { type: "image/jpeg" }))).rejects.toThrow("Unable to connect to the food analysis server. Please try again shortly.");
  });
  it("rejects invalid uploads before contacting the backend", async () => {
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    await expect(predictFood(new File(["x"], "a.pdf", { type: "application/pdf" }))).rejects.toThrow();
    expect(fetcher).not.toHaveBeenCalled();
  });
});
