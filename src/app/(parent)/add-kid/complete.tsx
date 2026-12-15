import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeInDown,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import SafeLayout from "@/components/layouts/safe-layout";
import ButtonPrimaryAnimated from "@/components/ui/buttons/ButtonPrimaryAnimated";
import assessmentQuestions from "@/data/questions.json";
import { useAddKid } from "@/hooks/use-kids";
import {
  ADD_KID_ANSWERS_KEY,
  ADD_KID_DETAILS_KEY,
  clearSetupData,
  getSetupData,
} from "@/lib/setup-storage";
import { colors } from "@/theme/tokens";

function normalizeGender(value?: string): "boy" | "girl" | "other" | null {
  if (!value) return null;
  const v = value.toLowerCase();
  if (v === "boy" || v === "girl") return v;
  return "other";
}

function normalizeGrade(value?: string): number {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export default function AddKidCompleteScreen() {
  const createKid = useAddKid();

  const [animDone, setAnimDone] = useState(false);
  const [saved, setSaved] = useState(false);
  const [childName, setChildName] = useState("");
  const [score, setScore] = useState<{ correct: number; total: number } | null>(
    null,
  );
  const started = useRef(false);

  const textTranslateY = useSharedValue(30);
  const textOpacity = useSharedValue(0);

  const save = async () => {
    const { details, answers } = await getSetupData(
      ADD_KID_DETAILS_KEY,
      ADD_KID_ANSWERS_KEY,
    );

    const name = String(details.full_name ?? "").trim();
    setChildName(name);

    const correct = assessmentQuestions.reduce(
      (acc, q) => acc + (answers[String(q.id)] === q.answer ? 1 : 0),
      0,
    );
    setScore({ correct, total: assessmentQuestions.length });

    const dob = details.date_of_birth
      ? new Date(details.date_of_birth).toISOString().slice(0, 10)
      : null;

    createKid.mutate(
      {
        full_name: name || "Child",
        date_of_birth: dob,
        gender: normalizeGender(details.gender),
        grade: normalizeGrade(details.grade),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        assessment_answers: answers,
      },
      {
        onSuccess: () => {
          setSaved(true);
          clearSetupData(ADD_KID_DETAILS_KEY, ADD_KID_ANSWERS_KEY);
        },
      },
    );
  };

  const finish = () => {
    router.replace("/(parent)/(tabs)");
  };

  useEffect(() => {
    if (started.current) return; // StrictMode runs effects twice in dev
    started.current = true;
    save();
  }, []);

  useEffect(() => {
    textOpacity.value = withDelay(400, withTiming(1, { duration: 600 }));
    textTranslateY.value = withDelay(
      400,
      withSpring(0, {}, (done) => {
        if (done) runOnJS(setAnimDone)(true);
      }),
    );
  }, [textOpacity, textTranslateY]);

  const textAnimatedStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textTranslateY.value }],
  }));

  const failed = createKid.isError;
  const enabled = !createKid.isPending && (failed || (animDone && saved));

  return (
    <SafeLayout>
      <View style={styles.content}>
        <Animated.View
          style={styles.mascotContainer}
          entering={FadeInDown.duration(600)}
        >
          <View style={styles.mascotCircle}>
            <Text style={styles.mascotEmoji}>🦉</Text>
          </View>
        </Animated.View>

        <Animated.View style={[styles.textContainer, textAnimatedStyle]}>
          <Text style={styles.title}>
            {childName ? `${childName} is all set!` : "All set!"}
          </Text>
          <Text style={styles.subtitle}>
            {failed
              ? (createKid.error?.message ??
                "Couldn't save this child profile. Please try again.")
              : saved
                ? "Their personalised lessons are ready."
                : "Calculating the best lessons..."}
          </Text>

          {score && !failed && (
            <View style={styles.scorePill}>
              <Text style={styles.scoreText}>
                Assessment: {score.correct}/{score.total} correct
              </Text>
            </View>
          )}
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <ButtonPrimaryAnimated
          title={failed ? "Try again" : "Done"}
          disabled={!enabled}
          onPress={saved ? finish : save}
        />
        {failed && (
          <Pressable
            style={styles.cancelButton}
            onPress={() => router.replace("/(parent)/(tabs)")}
          >
            <Text style={styles.cancelText}>Back to Parent area</Text>
          </Pressable>
        )}
      </View>
    </SafeLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  mascotContainer: {
    marginBottom: 32,
    alignItems: "center",
  },
  mascotCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  mascotEmoji: {
    fontSize: 56,
  },
  textContainer: {
    alignItems: "center",
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 28,
    color: colors.text,
    marginBottom: 8,
    fontFamily: "QuicksandSemibold",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: "center",
    fontFamily: "QuicksandMedium",
  },
  scorePill: {
    marginTop: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primaryBg + "70",
  },
  scoreText: {
    fontFamily: "QuicksandBold",
    fontSize: 13,
    color: colors.primaryDark,
  },
  footer: {
    gap: 10,
    paddingBottom: 8,
  },
  cancelButton: {
    alignItems: "center",
    paddingVertical: 8,
  },
  cancelText: {
    fontFamily: "QuicksandBold",
    fontSize: 14,
    color: colors.textSecondary,
  },
});
