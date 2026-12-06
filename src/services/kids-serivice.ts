import { supabase } from "@/lib/supabase";

export type Kid = { id: string; name: string; avatar_url: string | null };

export async function fetchKids() {
  const { data, error } = await supabase.rpc("get_my_kids");
  if (error) throw error;
  return data as { activeId: string | null; kids: Kid[] };
}

export const selectKid = async (kidId: string) => {
  const { error } = await supabase.rpc("select_kid", { p_kid_id: kidId });
  if (error) throw error;
};
