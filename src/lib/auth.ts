// Frontend demo auth. Swap these functions for a real provider later.
export type User = { name: string; email: string; goal: number };
const KEY = "nv_user";

export const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export function getUser(): User | null {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; }
}
export function saveUser(u: User) { localStorage.setItem(KEY, JSON.stringify(u)); }

export async function signIn(email: string, _password: string): Promise<User> {
  await new Promise((r) => setTimeout(r, 900));
  const existing = getUser();
  const user = existing?.email === email ? existing : { name: email.split("@")[0] ?? "friend", email, goal: 2000 };
  saveUser(user);
  return user;
}
export async function signUp(name: string, email: string, _password: string): Promise<User> {
  await new Promise((r) => setTimeout(r, 900));
  const user = { name, email, goal: 2000 };
  saveUser(user);
  return user;
}
export function signOut() { localStorage.removeItem(KEY); }
