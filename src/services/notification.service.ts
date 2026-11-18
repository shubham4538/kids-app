import { supabase } from "@/lib/supabase";

// Registers this device's Expo push token for the signed-in child, so a
// server can send remote pushes later
export async function savePushToken(token: string, platform: string) {
  const { error } = await supabase.rpc("register_push_token", { p_token: token, p_platform: platform });
  if (error) throw error;
}
