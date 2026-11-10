import { z } from "zod";

/**
 * DEMO-ONLY browser accounts. Accounts live in this browser's localStorage and
 * are NOT secure: anyone with access to the device can read or change them.
 * Nothing here talks to a server, database, or authentication service.
 */

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Enter your email.").email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Enter your full name.").max(100, "Name is too long."),
    email: z.string().trim().min(1, "Enter your email.").email("Enter a valid email address.").max(255, "Email is too long."),
    password: z.string().min(1, "Enter a password."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });

type Account = { name: string; email: string; passwordHash: string };
export type DemoSession = { name: string; email: string };

const ACCOUNTS_KEY = "ps_demo_accounts";
const SESSION_KEY = "ps_demo_session";

async function hash(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

function readAccounts(): Account[] {
  try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "[]"); } catch { return []; }
}

export async function registerDemoAccount(input: { name: string; email: string; password: string }) {
  const email = input.email.trim().toLowerCase();
  const accounts = readAccounts();
  if (accounts.some((a) => a.email === email)) throw new Error("An account with this email already exists. Try logging in.");
  accounts.push({ name: input.name.trim(), email, passwordHash: await hash(input.password) });
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export async function loginDemoAccount(input: { email: string; password: string }): Promise<DemoSession> {
  const email = input.email.trim().toLowerCase();
  const account = readAccounts().find((a) => a.email === email);
  if (!account || account.passwordHash !== (await hash(input.password))) throw new Error("Email or password is incorrect.");
  const session = { name: account.name, email: account.email };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function getDemoSession(): DemoSession | null {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY) || "null") as DemoSession | null;
    return s && typeof s.email === "string" && typeof s.name === "string" ? s : null;
  } catch { return null; }
}

export function logoutDemo() {
  localStorage.removeItem(SESSION_KEY);
}

/** Turns zod issues into one message per field. */
export function fieldErrors(issues: z.ZodIssue[]) {
  const out: Record<string, string> = {};
  for (const i of issues) { const k = String(i.path[0]); if (!out[k]) out[k] = i.message; }
  return out;
}
