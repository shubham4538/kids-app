import { supabase } from "@/lib/supabase";

export type Hole = {
  piece: string;
  locked?: boolean;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  rotate?: number;
  z?: number;
};
export type DragPayload = {
  piece_type: string;
  hole_style: "outline" | "faded" | "plain";
  background?: string;
  holes: Hole[];
  extras?: string[];
};

export type DotPayload = {
  rows: number;
  cols: number;
  edges: [number, number][];
};

export type LessonCard = {
  lessonNo: number;
  total: number;
  position: number;
  completed: boolean;
  timeSpent: number;
  current: boolean;
};

export type LessonQuestion = {
  id: string;
  category: string;
  type: "mcq" | "fib" | "drag" | "dot";
  prompt: string;
  options: string[];
  correct_index: number;
  explanation: string | null;
  is_image: boolean;
  question_image: boolean;
  payload?: DragPayload | DotPayload;
};

export type LessonData = {
  lessonNo: number;
  position: number; // questions already done, so continue at position + 1
  completed: boolean;
  wrongIds: string[];
  questions: LessonQuestion[];
};

export type SaveInput = {
  subjectId: string;
  lessonNo: number;
  position: number;
  wrongIds?: string[]; // only the new ones since the last save
  seconds?: number; // time since the last save
};

export type SaveResult = {
  position: number;
  total: number;
  completed: boolean;
  justCompleted: boolean;
};

// these errors come from `raise exception 'TEXT'`, so the code is in error.message
const fail = (error: { message: string }) =>
  Object.assign(new Error(error.message), { code: error.message });

export async function fetchLessonList(
  subjectId: string,
): Promise<LessonCard[]> {
  const { data, error } = await supabase.rpc("get_lesson_list", {
    p_subject_id: subjectId,
  });
  if (error) throw fail(error);
  return data as LessonCard[];
}

export async function fetchLessonQuestions(
  subjectId: string,
  lessonNo: number,
): Promise<LessonData> {
  const { data, error } = await supabase.rpc("get_lesson_questions", {
    p_subject_id: subjectId,
    p_lesson_no: lessonNo,
  });
  if (error) throw fail(error);
  return data as LessonData;
}

export async function saveLessonProgress(
  input: SaveInput,
): Promise<SaveResult> {
  const { data, error } = await supabase.rpc("save_lesson_progress", {
    p_subject_id: input.subjectId,
    p_lesson_no: input.lessonNo,
    p_position: input.position,
    p_wrong_ids: input.wrongIds ?? [],
    p_seconds: Math.round(input.seconds ?? 0),
  });
  if (error) throw fail(error);
  return data as SaveResult;
}

const MESSAGES: Record<string, string> = {
  LESSON_LOCKED: "Finish the earlier lesson first",
  LESSON_NOT_FOUND: "We couldn't find that lesson",
  USER_NOT_FOUND: "Please sign in again",
};
export const lessonErrorMessage = (e: any) =>
  MESSAGES[e?.code] ?? "Something went wrong";
