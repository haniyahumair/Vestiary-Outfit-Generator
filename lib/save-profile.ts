import { supabase } from "@/lib/supabase";

export type ProfilePayload = {
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
};

export async function saveProfile(
  userId: string,
  payload: ProfilePayload,
): Promise<void> {
  const { error: insertError } = await supabase.from("profiles").insert({
    id: userId,
    ...payload,
  });

  if (!insertError) return;

  // Row may already exist (e.g. from an old trigger)
  if (insertError.code !== "23505") throw insertError;

  const { error: updateError } = await supabase
    .from("profiles")
    .update(payload)
    .eq("id", userId);

  if (updateError) throw updateError;
}
