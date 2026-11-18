import { useCompleteLesson } from "@/hooks/use-lesson";
import { completeErrorMessage } from "@/services/user-lessons";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  addWrong,
  clearSession,
  markEnded,
  startSession,
} from "./lesson-session";

export const lessonResultKey = ["lessonResult"] as const;

export function useLessonPlay(lesson: { id: string; subjectId: string }) {
  const qc = useQueryClient();
  const complete = useCompleteLesson();
  const [finished, setFinished] = useState(false);

  // 1. start: clear old storage and note the start time, once
  const begin = () => {
    startSession(lesson.id, lesson.subjectId);
  };

  // 2. wrong answer: remember it, and take a heart only the first time
  const onWrong = async (questionId: string) => {
    const isNew = await addWrong(questionId);
    if (!isNew) return; // a retried question never costs a second heart
  };

  // 3. finish: send the session to the server, then show the rewards
  const finish = async () => {
    const s = await markEnded();
    if (!s) return;
    complete.mutate(
      {
        lessonId: s.lessonId,
        subjectId: s.subjectId,
        wrongIds: s.wrongIds,
        startedAt: new Date(s.startedAt),
        endedAt: new Date(s.endedAt!),
      },
      {
        onSuccess: async (result) => {
          qc.setQueryData(lessonResultKey, result); // the rewards screen reads this
          await clearSession(); // only after the server confirmed
          setFinished(true); // turns off the back warning
        },
        onError: (e) => completeErrorMessage(e),
      },
    );
  };

  // 4. leave the question screen for the rewards screen
  useEffect(() => {
    if (finished) router.replace("/screens/lesson-result");
  }, [finished]);

  return {
    begin,
    onWrong,
    finish,
    abandon: clearSession,
    finished,
    finishing: complete.isPending,
  };
}
