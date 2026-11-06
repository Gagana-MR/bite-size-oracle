import { supabase } from "@/integrations/supabase/client";
export type User = { id: string; name: string; email: string; phone: string; goal: number };

export const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export async function getUser(): Promise<User | null> {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  const { data: profile, error: profileError } = await supabase.from("profiles").select("name, goal").eq("id", user.id).single();
  if (profileError) throw profileError;
  return { id: user.id, name: profile.name || "friend", goal: profile.goal, email: user.email ?? "", phone: user.phone ?? "" };
}
export async function saveUser(u: User) {
  const { error } = await supabase.from("profiles").update({ name: u.name, goal: u.goal }).eq("id", u.id);
  if (error) throw error;
}

export async function signIn(email: string, password: string): Promise<User> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  const user = await getUser();
  if (!user) throw new Error("Please sign in again.");
  return user;
}
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  localStorage.removeItem("nv_user");
}
