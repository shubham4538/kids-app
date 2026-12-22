import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInRight, FadeOutLeft } from "react-native-reanimated";

import SafeLayout from "@/components/layouts/safe-layout";
import StateView from "@/components/layouts/state-view";
import ProgressHeader from "@/components/lesson/progress-header";
import ButtonPrimaryAnimated from "@/components/ui/buttons/ButtonPrimaryAnimated";
import { useOnline } from "@/context/network-context";
import {
  lessonListKey,
  useLessonQuestions,
  useSaveLessonProgress,
} from "@/hooks/use-lesson";
import { subjectsKey } from "@/hooks/use-subjects";
import { feedback } from "@/lib/feedback";
import { preloadQuestions } from "@/lib/functions/question-image";
import { useBackConfirm } from "@/lib/navigate-back";
import { useSpeech } from "@/lib/speech";
import {
  DotPayload,
  DragPayload,
  lessonErrorMessage,
  LessonQuestion,
} from "@/services/user-lessons";
import { useQueryClient } from "@tanstack/react-query";
import DotQuestion from "./dot-question";
import DragQuestion from "./drag-question";
import QuestionLayout from "./question-layout";

export default function LessonScreen() {
  const { levelId, subjectId } = useLocalSearchParams<{
    levelId: string;
    subjectId: string;
  }>();
  const lessonNo = Number(levelId);
  const {
    data: lesson,
    isError,
    error,
    refetch,
  } = useLessonQuestions(subjectId, lessonNo);

  if (isError) {
    return (
      <SafeLayout>
        <StateView
          kind="error"
          message={lessonErrorMessage(error)}
          onRetry={() => refetch()}
        />
      </SafeLayout>
    );
  }
  if (!lesson) return <StateView kind="loading" />;
  return (
    <LessonPlay lesson={lesson} subjectId={subjectId} lessonNo={lessonNo} />
  );
}

function LessonPlay({
  lesson,
  subjectId,
  lessonNo,
}: {
  lesson: { position: number; questions: LessonQuestion[] };
  subjectId: string;
  lessonNo: number;
}) {
  const qc = useQueryClient();
  const { questions } = lesson;
  const total = questions.length;
  const startAt = lesson.position < total ? lesson.position : 0;

  const [solved, setSolved] = useState(false);
  const [started, setStarted] = useState(false);
  const [current, setCurrent] = useState(startAt);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  const lastSave = useRef(Date.now());
  const justCompleted = useRef(false);
  const save = useSaveLessonProgress();
  const { isOnline } = useOnline();
  const { speak, stop } = useSpeech();

  const question = questions[current];
  const isLast = current === total - 1;
  const isDrag = question.type === "drag";
  const isDot = question.type === "dot";
  const isInteractive = isDrag || isDot;

  // Preload initial questions immediately (before Get Started) and upcoming questions as the child progresses
  useEffect(() => {
    preloadQuestions(questions.slice(current, current + 4));
  }, [current, questions]);

  useEffect(() => {
    stop();
    if (started) speak(question.prompt);
  }, [current, started]);

  const begin = () => {
    feedback.tap();
    lastSave.current = Date.now();
    setStarted(true);
  };

  const check = () => {
    const wrong = selected !== question.options[question.correct_index];
    if (wrong) {
      feedback.wrong();
    } else {
      feedback.correct();
    }
    setChecked(true);

    const now = Date.now();
    save.mutate(
      {
        subjectId,
        lessonNo,
        position: current + 1,
        wrongIds: wrong ? [question.id] : [],
        seconds: (now - lastSave.current) / 1000,
      },
      {
        onSuccess: (r) => {
          if (r.justCompleted) justCompleted.current = true;
        },
      },
    );
    lastSave.current = now;
  };

  const next = () => {
    if (isLast) {
      qc.invalidateQueries({ queryKey: lessonListKey(subjectId) });
      qc.invalidateQueries({ queryKey: subjectsKey });
      router.replace("/(app)/screens/lesson-result"); // adjust your routes
      return;
    }
    setSelected(null);
    setChecked(false);
    setCurrent((c) => c + 1);
  };

  const finishDrag = () => {
    save.mutate({
      subjectId,
      lessonNo,
      position: current + 1,
      wrongIds: [],
      seconds: (Date.now() - lastSave.current) / 1000,
    });
    lastSave.current = Date.now();
    setSolved(false);
    next();
  };

  const leave = () => {
    qc.invalidateQueries({ queryKey: lessonListKey(subjectId) }); // the cards show the new position
    qc.invalidateQueries({ queryKey: subjectsKey }); // the completed count on the subject card
    router.back();
  };

  const confirmBack = useBackConfirm(leave, started);

  return (
    <SafeLayout>
      <ProgressHeader
        started={started}
        current={current}
        total={total}
        onBack={started ? confirmBack : leave}
      />

      <Animated.View
        key={current}
        style={{ flex: 1 }}
        entering={FadeInRight.duration(300)}
        exiting={FadeOutLeft.duration(200)}
      >
        {!started ? (
          <View style={styles.container}>
            <Text style={styles.startTitle}>
              Hey there, Good to see you again
            </Text>
            <Image
              source={require("@/assets/gifs/happy.gif")}
              style={{ height: 150, width: 150 }}
            />
          </View>
        ) : isDrag ? (
          <DragQuestion
            key={question.id}
            payload={question.payload as DragPayload}
            onSolved={() => setSolved(true)}
          />
        ) : isDot ? (
          <DotQuestion
            key={question.id}
            payload={question.payload as DotPayload}
            onSolved={() => setSolved(true)}
          />
        ) : (
          <QuestionLayout
            question={question}
            selected={selected}
            checked={checked}
            onSelect={(option) => {
              feedback.select();
              speak(option);
              setSelected(option);
            }}
          />
        )}
      </Animated.View>

      <ButtonPrimaryAnimated
        title={
          !started
            ? "Get Started"
            : isInteractive || checked
              ? isLast
                ? "Finish"
                : "Continue"
              : "Check"
        }
        disabled={
          !isOnline ||
          (started && (isInteractive ? !solved : !checked && !selected))
        }
        onPress={
          !started
            ? begin
            : isInteractive
              ? finishDrag
              : !checked
                ? check
                : next
        }
      />
    </SafeLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  startTitle: {
    fontFamily: "QuicksandBold",
    fontSize: 18,
    lineHeight: 28,
    color: "#5a5a5a",
    maxWidth: 250,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderWidth: 2,
    borderRadius: 15,
    borderColor: "#dedede",
  },
});
