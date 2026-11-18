import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import SafeLayout from "@/components/layouts/safe-layout";
import StateView from "@/components/layouts/state-view";
import ProgressHeader from "@/components/lesson/progress-header";
import {
  OptionAnswer,
  OptionAnswerImage,
} from "@/components/ui/buttons/button-option";
import ButtonPrimaryAnimated from "@/components/ui/buttons/ButtonPrimaryAnimated";
import { useLesson } from "@/hooks/use-lesson";
import { useLessonPlay } from "@/lib/lesson/lesson-play";
import { useBackConfirm } from "@/lib/navigate-back";
import { useSpeech } from "@/lib/text-speech";
import { Lesson } from "@/services/user-lessons";
import { haptics } from "@/utils/haptics";
import Animated, { FadeInRight, FadeOutLeft } from "react-native-reanimated";

export default function LessonScreen() {
  const { levelId } = useLocalSearchParams<{ levelId: string }>();
  const { data: lesson } = useLesson(levelId);

  if (!lesson) return <StateView kind="loading" />;
  return <LessonPlay lesson={lesson} />;
}

function LessonPlay({ lesson }: { lesson: Lesson }) {
  const { questions } = lesson;
  const [started, setStarted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const { speak, stop } = useSpeech();

  const play = useLessonPlay(lesson);

  const leave = () => {
    play.abandon();
    router.back();
  };
  // the leave warning only matters once the lesson has started
  const confirmBack = useBackConfirm(leave, started && !play.finished);

  const question = questions[current];
  const picked = answers[question.id];
  const isImage = question.category === "image";

  useEffect(() => {
    stop();
    if (started) speak(question.prompt);
  }, [current, started]);

  const selectOption = (option: string, index: number) => {
    if (picked) return; // one answer per question
    haptics.trigger("selection");
    speak(option);
    setAnswers((prev) => ({ ...prev, [question.id]: option }));
    if (index !== question.correct_index) play.onWrong(question.id); // once, here
  };

  const onContinue = () => {
    haptics.trigger("medium");
    if (!started) {
      play.begin();
      setStarted(true);
    } else if (current < questions.length - 1) {
      setCurrent((c) => c + 1);
    } else {
      play.finish();
    }
  };

  // extra padding ?
  return (
    <>
      <SafeLayout>
        <ProgressHeader
          started={started}
          current={current}
          total={questions.length}
          onBack={started && !play.finished ? confirmBack : leave}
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
            <View style={styles.content}>
              <Text style={styles.title}>{question.prompt}</Text>

              <View
                style={
                  isImage
                    ? { flexDirection: "row", flexWrap: "wrap", gap: 10 }
                    : { gap: 10 }
                }
              >
                {question.options.map((option, i) => {
                  const props = {
                    title: option,
                    answer: i === question.correct_index,
                    selected: picked === option,
                    disabled: !!picked && picked !== option,
                    onPress: () => selectOption(option, i),
                  };
                  return isImage ? (
                    <View key={option} style={{ width: "48%" }}>
                      <OptionAnswerImage {...props} image={{ uri: option }} />
                    </View>
                  ) : (
                    <OptionAnswer key={option} {...props} />
                  );
                })}
              </View>
            </View>
          )}
        </Animated.View>

        <ButtonPrimaryAnimated
          title={
            !started
              ? "Get Started"
              : current === questions.length - 1
                ? "Finish"
                : "Continue"
          }
          disabled={(started && !picked) || play.finishing}
          onPress={onContinue}
        />
      </SafeLayout>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  content: {
    flex: 1,
    gap: 30,
    paddingVertical: 15,
    paddingHorizontal: 5,
  },

  title: {
    fontFamily: "QuicksandBold",
    fontSize: 20,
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
