import { describe, it, expect } from "vitest";
import { normalizePrediction, validateImage } from "./predict";

describe("predict", () => {
  it("converts 0-1 confidence to percent", () => {
    expect(normalizePrediction({ food_name: "Pizza", confidence: 0.92, calories: 285, portion_grams: 120 })).toEqual({
      food: "Pizza", grams: 120, calories: 285, confidence: 92,
    });
  });
  it("rejects response without food name", () => {
    expect(() => normalizePrediction({ calories: 100 })).toThrow();
  });
  it("rejects non-image files", () => {
    expect(validateImage(new File(["x"], "a.pdf", { type: "application/pdf" }))).not.toBeNull();
  });
});
