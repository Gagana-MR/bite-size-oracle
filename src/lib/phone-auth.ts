import { supabase } from "@/integrations/supabase/client";

export function normalizePhone(phone: string): string | null {
  const normalized = phone.replace(/[\s()-]/g, "");
  return /^\+[1-9]\d{7,14}$/.test(normalized) ? normalized : null;
}

export async function sendPhoneOtp(phone: string, name?: string) {
  const normalized = normalizePhone(phone);
  if (!normalized) throw new Error("Enter a phone number with country code, such as +91 followed by your number.");
  const { error } = await supabase.auth.signInWithOtp({ phone: normalized, options: { shouldCreateUser: Boolean(name), ...(name ? { data: { name } } : {}) } });
  if (error) throw error;
}

export async function verifyPhoneOtp(phone: string, token: string) {
  const normalized = normalizePhone(phone);
  if (!normalized || !/^\d{6,8}$/.test(token.trim())) throw new Error("Enter the verification code from your SMS.");
  const { data, error } = await supabase.auth.verifyOtp({ phone: normalized, token: token.trim(), type: "sms" });
  if (error) throw error;
  if (!data.session) throw new Error("Verification did not complete. Please request another code.");
}