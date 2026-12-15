import { useEffect, useState } from "react";
import { BackHandler, Image, StyleSheet, Text, View } from "react-native";

import ProgressHeader from "@/components/lesson/progress-header";
import {
  OptionAnswer,
  OptionSelect,
} from "@/components/ui/buttons/button-option";
import ButtonPrimaryAnimated from "@/components/ui/buttons/ButtonPrimaryAnimated";
import DatePicker from "@/components/ui/date-picker";
import InputText from "@/components/ui/input-text";
import { haptics } from "@/lib/feedback/haptics";
import { useBackConfirm } from "@/lib/navigate-back";
import type { OptionState } from "@/lib/types/button";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Animated, {
  FadeInLeft,
  FadeInRight,
  FadeOutLeft,
  FadeOutRight,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SetupLayout({
  heading,
  questions,
  onComplete,
  storageKey,
  mode,
  onExit,
}: {
  heading: string;
  questions: any[];
  onComplete: () => void;
  storageKey: string;
  mode?: "select" | "quiz";
  onExit?: () => void;
}) {
  const isSelectMode =
    mode ? mode === "select" : storageKey === "userDetails";
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [started, setStarted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [dir, setDir] = useState<"next" | "back">("next");
  const [target, setTarget] = useState<number | null>(null);
  const question = questions[current];

  useBackConfirm(() => {
    if (onExit) {
      onExit();
    } else {
      BackHandler.exitApp();
    }
  }, started);

  useEffect(() => {
    if (target === null) return;
    setCurrent(target); // runs after the old view re-rendered with the new exit
    setTarget(null);
  }, [target]);

  // every question change goes through this
  const go = (to: number) => {
    if (to === current) return;
    if (to < 0) {
      setStarted(false);
      return;
    }
    setDir(to > current ? "next" : "back"); // commits first
    setTarget(to);
  };

  const Continue = async () => {
    haptics.trigger("medium");
    if (!started) {
      setStarted(true);
      return;
    }

    if (current < questions.length - 1) {
      go(current + 1);
    } else {
      await handleComplete();
    }
  };

  const continueNext = question ? !!answers[question.id] : false;

  const selectOption = (option: any) => {
    console.log(option, question.id, answers);
    haptics.trigger("selection");

    setAnswers((prev) => ({
      ...prev,
      [question.id]: option,
    }));
  };

  const handleComplete = async () => {
    await AsyncStorage.setItem(storageKey, JSON.stringify(answers));
    onComplete();
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#fff", paddingHorizontal: 20 }}
    >
      <View style={{ flex: 1 }}>
        {/* Header */}
        <ProgressHeader
          started={started}
          current={current}
          total={questions.length}
          onBack={() => {
            if (!started) {
              onExit?.();
            } else {
              go(current - 1);
            }
          }}
        />

        {/* Content */}
        <Animated.View
          key={current}
          style={{ flex: 1 }}
          entering={(dir === "back" ? FadeInLeft : FadeInRight).duration(300)}
          exiting={(dir === "back" ? FadeOutRight : FadeOutLeft).duration(200)}
        >
          {!started ? (
            <View style={styles.container}>
              <Text style={styles.startTitle}>{heading}</Text>
              <Image
                source={require("@/assets/gifs/happy.gif")}
                style={{ height: 150, width: 150 }}
              ></Image>
            </View>
          ) : (
            <View style={styles.content}>
              {/* Title */}
              <Text style={styles.title}>{question.question}</Text>

              {/* Options */}
              <View style={{ gap: 10 }}>
                {question.options ? (
                  question.options.map((option: any) => {
                    if (isSelectMode) {
                      return (
                        <OptionSelect
                          key={option}
                          title={option}
                          selected={answers[question.id] === option}
                          onPress={() => selectOption(option)}
                        />
                      );
                    }

                    const picked = answers[question.id];
                    const state: OptionState = !picked
                      ? "default"
                      : option === question.answer
                        ? "correct"
                        : picked === option
                          ? "wrong"
                          : "default";

                    return (
                      <OptionAnswer
                        key={option}
                        title={option}
                        state={state}
                        onPress={() => !picked && selectOption(option)}
                        disabled={!!picked && state === "default"}
                      />
                    );
                  })
                ) : (
                  <>
                    {question.type === "text" && (
                      <InputText
                        value={answers[question.id] ?? ""}
                        onChangeText={selectOption}
                        placeholder={question.placeholder}
                      />
                    )}
                    {question.type === "date" && (
                      <DatePicker
                        value={
                          answers[question.id]
                            ? new Date(answers[question.id])
                            : undefined
                        }
                        selectDate={selectOption}
                      />
                    )}
                  </>
                )}
              </View>
            </View>
          )}
        </Animated.View>

        {/* Button */}
        <ButtonPrimaryAnimated
          disabled={started && !continueNext}
          onPress={Continue}
          title={!started ? "Get Started" : "Continue"}
        />
      </View>
    </SafeAreaView>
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
    gap: 15,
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
    // textAlign: "center",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderWidth: 2,
    borderRadius: 15,
    borderColor: "#dedede",
  },
});
