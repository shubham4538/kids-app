import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInRight, FadeOutLeft } from "react-native-reanimated";

import SafeLayout from "@/components/layouts/safe-layout";
import StateView from "@/components/layouts/state-view";
import ProgressHeader from "@/components/lesson/progress-header";
import ButtonPrimaryAnimated from "@/components/ui/buttons/ButtonPrimaryAnimated";
import {
  lessonListKey,
  useLessonQuestions,
  useSaveLessonProgress,
} from "@/hooks/use-lesson";
import { subjectsKey } from "@/hooks/use-subjects";
import { useBackConfirm } from "@/lib/navigate-back";
import { useSpeech } from "@/lib/text-speech";
import { LessonQuestion } from "@/services/user-lessons";
import { haptics } from "@/utils/haptics";
import { useQueryClient } from "@tanstack/react-query";
import QuestionLayout from "./question-layout";

export default function LessonScreen() {
  const { levelId, subjectId } = useLocalSearchParams<{
    levelId: string;
    subjectId: string;
  }>();
  const lessonNo = Number(levelId);
  const { data: lesson } = useLessonQuestions(subjectId, lessonNo);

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

  const [started, setStarted] = useState(false);
  const [current, setCurrent] = useState(startAt);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  const lastSave = useRef(Date.now()); // for the seconds since the last save
  const justCompleted = useRef(false);
  const save = useSaveLessonProgress();
  const { speak, stop } = useSpeech();

  const question = questions[current];
  const isLast = current === total - 1;

  useEffect(() => {
    stop();
    if (started) speak(question.prompt);
  }, [current, started]);

  const begin = () => {
    haptics.trigger("medium");
    lastSave.current = Date.now();
    setStarted(true);
  };

  // the answer is registered here: reveal it and save the progress
  const check = () => {
    haptics.trigger("medium");
    const wrong = selected !== question.options[question.correct_index];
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
    haptics.trigger("medium");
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

  const leave = () => {
    qc.invalidateQueries({ queryKey: lessonListKey(subjectId) }); // the cards show the new position
    qc.invalidateQueries({ queryKey: subjectsKey }); // the completed count on the subject card
    router.back();
  };

  // the warning popup, exactly as before: system back button, plus the returned function for the header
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
        ) : (
          <QuestionLayout
            question={question}
            selected={selected}
            checked={checked}
            onSelect={(option) => {
              haptics.trigger("selection");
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
            : !checked
              ? "Check"
              : isLast
                ? "Finish"
                : "Continue"
        }
        disabled={started && !checked && !selected}
        onPress={!started ? begin : !checked ? check : next}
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
