import {
  fetchLessonList,
  fetchLessonQuestions,
  SaveInput,
  saveLessonProgress,
} from "@/services/user-lessons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const lessonListKey = (subjectId: string) =>
  ["lesson-list", subjectId] as const;
export const lessonKey = (subjectId: string, lessonNo: number) =>
  ["lesson", subjectId, lessonNo] as const;

// the cards on the lesson screen
export const useLessonList = (subjectId: string | undefined) =>
  useQuery({
    queryKey: lessonListKey(subjectId ?? ""),
    queryFn: () => fetchLessonList(subjectId!),
    enabled: !!subjectId,
  });

// one lesson's questions plus where the kid left off
export const useLessonQuestions = (
  subjectId: string | undefined,
  lessonNo: number | undefined,
) =>
  useQuery({
    queryKey: lessonKey(subjectId ?? "", lessonNo ?? 0),
    queryFn: () => fetchLessonQuestions(subjectId!, lessonNo!),
    enabled: !!subjectId && !!lessonNo,
    staleTime: Infinity, // the questions are fixed, and a refetch mid-lesson would reset the screen
    refetchOnWindowFocus: false,
    retry: false, // LESSON_LOCKED is a real answer
  });

export function useSaveLessonProgress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveInput) => saveLessonProgress(input),
    onSuccess: (result, input) => {
      // the cards only need a refresh when something visible changed
      if (result.justCompleted) {
        qc.invalidateQueries({ queryKey: lessonListKey(input.subjectId) }); // the next lesson appears
      }
      // keep the saved position in the cache, so reopening the lesson resumes at the right spot
      qc.setQueryData(lessonKey(input.subjectId, input.lessonNo), (old: any) =>
        old
          ? { ...old, position: result.position, completed: result.completed }
          : old,
      );
    },
  });
}
