import { supabase } from "@/lib/supabase";

import { Subject } from "@/lib/types/subject";

export type LessonItem = {
  id: string;
  lessonNo: number;
  kind: "regular" | "revision";
  status: "completed" | "unlocked" | "locked";
  xp: number;
};

export async function fetchSubjects(): Promise<Subject[]> {
  const { data, error } = await supabase.rpc("get_subjects");
  if (error) throw error;
  return data as Subject[];
}
