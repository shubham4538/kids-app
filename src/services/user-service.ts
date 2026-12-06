import { supabase } from "@/lib/supabase";

export type User = {
  auth_user_id: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
  date_of_birth: string | null;
  full_name: string | null;
  gender: "boy" | "girl" | "other" | null;
  grade: number | null;
  id: string;
  timezone: string;
  setup_complete: boolean;
  username: string | null;
};

export async function fetchUser() {
  const { data, error } = await supabase.rpc("get_me").single();
  if (error) throw error;
  return data as User;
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
