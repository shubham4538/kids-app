import { supabase } from "@/lib/supabase";

export async function fetchUser() {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("NOT_LOGGED_IN");

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("auth_user_id", auth.user.id)
    .single();

  if (error) throw error;
  return data;
}

export async function updateUser(patch: Record<string, unknown>) {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("NOT_LOGGED_IN");

  const { error } = await supabase
    .from("users")
    .update(patch)
    .eq("auth_user_id", auth.user.id);

  if (error) throw error;
}
