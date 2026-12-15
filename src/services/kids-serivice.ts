import { supabase } from "@/lib/supabase";

export type Kid = { id: string; name: string; avatar_url: string | null };

export type AddKidInput = {
  full_name: string;
  date_of_birth: string | null;
  gender: "boy" | "girl" | "other" | null;
  grade: number;
  timezone: string;
  assessment_answers?: Record<string, string>;
};

export async function fetchKids() {
  const { data, error } = await supabase.rpc("get_my_kids");
  if (error) throw error;
  return data as { activeId: string | null; kids: Kid[] };
}

export const selectKid = async (kidId: string) => {
  const { error } = await supabase.rpc("select_kid", { p_kid_id: kidId });
  if (error) throw error;
};

export async function addKid(input: AddKidInput) {
  const { data, error } = await supabase.rpc("add_kid", {
    p_full_name: input.full_name,
    p_date_of_birth: input.date_of_birth,
    p_gender: input.gender,
    p_grade: input.grade,
    p_timezone: input.timezone,
  });
  if (error) throw error;
  return data as string | null;
}
