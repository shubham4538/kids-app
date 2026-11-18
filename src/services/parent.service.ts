import { supabase } from "@/lib/supabase";

export type ParentReport = {
  week: {
    lessons: number;
    minutes: number;
    answered: number;
    correct: number;
    active_days: number;
    days: { date: string; lessons: number }[]; // last 7 days, oldest first
  };
  subjects: {
    id: string;
    name: string;
    levels_total: number;
    levels_done: number;
    stars: number;
    answered: number;
    correct: number;
  }[];
  totals: { streak_days: number; xp: number; gems: number; stars: number; badges: number; mistakes: number };
  recent: { title: string; subject: string | null; percent: number; stars: number; passed: boolean; finished_at: string }[];
};

export async function fetchParentReport() {
  const { data, error } = await supabase.rpc("get_parent_report");
  if (error) throw error;
  return data as ParentReport;
}
