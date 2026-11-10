import { z } from "zod";

export const phoneSchema = z.string().trim().transform((value) => value.replace(/[\s()-]/g, "")).pipe(
  z.string().regex(/^\+?[1-9]\d{7,14}$/, "Enter a valid phone number, including your country code."),
);

export const loginFormSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1, "Enter your password."),
});
