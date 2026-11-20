import { supabase } from "@/lib/supabase";

export type Subject = {
  id: string;
  name: string;
  slug: string;
  totalLessons: number;
  completedLessons: number;
  currentLessonNo: number;
  timeSpentSeconds: number;
};

export async function fetchSubjects(): Promise<Subject[]> {
  const { data, error } = await supabase.rpc("get_subjects");
  if (error) throw error;
  return data as Subject[];
}
