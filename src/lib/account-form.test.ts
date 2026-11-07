import { describe, expect, it } from "vitest";
import { loginFormSchema, registerFormSchema } from "./account-form";

describe("Phone account forms", () => {
  it("accepts phone and password without email or OTP", () => {
    const result = loginFormSchema.safeParse({ phone: "+91 98765 43210", password: "example-pass" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.phone).toBe("+919876543210");
    expect(loginFormSchema.safeParse({ phone: "person@example.com", password: "example-pass" }).success).toBe(false);
  });
  it("requires a password", () => {
    expect(loginFormSchema.safeParse({ phone: "+919876543210", password: "" }).success).toBe(false);
  });
  it("collects name and age in registration", () => {
    const data = { name: "Alex", age: "21", phone: "+919876543210", password: "example-pass" };
    expect(registerFormSchema.parse(data).age).toBe(21);
    expect(registerFormSchema.safeParse({ ...data, name: "" }).success).toBe(false);
    expect(registerFormSchema.safeParse({ ...data, age: "" }).success).toBe(false);
  });
});