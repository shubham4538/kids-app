import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Toast from "react-native-toast-message";

import { useOnline } from "@/context/network-context";
import {
  fetchLessonList,
  fetchLessonQuestions,
  SaveInput,
  saveLessonProgress,
} from "@/services/user-lessons";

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

const NON_RETRYABLE = new Set([
  "LESSON_LOCKED",
  "LESSON_NOT_FOUND",
  "USER_NOT_FOUND",
]);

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
    retry: (count, err: any) =>
      count < 2 && !NON_RETRYABLE.has(err?.code ?? ""),
  });

export function useSaveLessonProgress() {
  const qc = useQueryClient();
  const { checkNow } = useOnline();
  return useMutation({
    mutationFn: (input: SaveInput) => saveLessonProgress(input),
    retry: 2,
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
    onError: () => {
      checkNow();
      Toast.show({
        type: "error",
        text1: "Couldn't save progress",
        text2: "Check your internet connection.",
      });
    },
  });
}
