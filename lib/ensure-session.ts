import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export async function ensureSessionAfterSignUp(
  email: string,
  password: string,
  signUpSession: Session | null,
): Promise<Session> {
  if (signUpSession) return signUpSession;

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  if (!data.session) {
    throw new Error("Could not start a session. Please try logging in.");
  }

  return data.session;
}
