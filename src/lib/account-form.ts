import { z } from "zod";

export const phoneSchema = z.string().trim().transform((value) => value.replace(/[\s()-]/g, "")).pipe(
  z.string().regex(/^\+?[1-9]\d{7,14}$/, "Enter a valid phone number, including your country code."),
);

export const loginFormSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1, "Enter your password."),
});

export const registerFormSchema = loginFormSchema.extend({
  name: z.string().trim().min(1, "Enter your name.").max(100, "Name is too long."),
  age: z.coerce.number().int("Enter your age in whole years.").positive("Enter a valid age.").max(120, "Enter a valid age."),
});