import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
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
import { useColors } from "@/constants/colors";
import { useUpdateUser } from "@/hooks/use-user";
import { calculateGrade } from "@/lib/calculate-grade";
import { clearSetupData, getSetupData } from "@/lib/setup-storage";

export default function AnimationScreen() {
  const colors = useColors();
  const styles = createStyles(colors);
  const update = useUpdateUser();

  const [animDone, setAnimDone] = useState(false);
  const [saved, setSaved] = useState(false);
  const started = useRef(false);

  const textTranslateY = useSharedValue(30);
  const textOpacity = useSharedValue(0);

  // step 1: save details + grade, runs once while the animation plays
  const save = async () => {
    const { details, answers } = await getSetupData();
    update.mutate(
      {
        ...details,
        grade: calculateGrade(answers),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      { onSuccess: () => setSaved(true) },
    );
  };

  // step 2: the button marks setup complete
  const finish = () =>
    update.mutate(
      { setup_complete: true },
      {
        onSuccess: () => {
          clearSetupData();
          router.replace("/(app)/(tabs)");
        },
      },
    );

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

  const failed = update.isError;
  const enabled = !update.isPending && (failed || (animDone && saved));

  return (
    <SafeLayout>
      <View style={styles.content}>
        <Animated.View
          style={[styles.mascotContainer]}
          entering={FadeInDown.duration(600)}
        >
          <View style={styles.mascotCircle}>
            <Text style={styles.mascotEmoji}>🦉</Text>
          </View>
        </Animated.View>

        {/* Animated Text */}
        <Animated.View style={[styles.textContainer, textAnimatedStyle]}>
          <Text style={styles.title}>{"You're all set!"}</Text>
          <Text style={styles.subtitle}>
            {"Calculating best lessons for you..."}
          </Text>
        </Animated.View>
      </View>

      <ButtonPrimaryAnimated
        title={failed ? "Try again" : "Complete Setup"}
        disabled={!enabled}
        onPress={saved ? finish : save}
      />
    </SafeLayout>
  );
}

const createStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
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
    },
    title: {
      fontSize: 28,
      color: colors.text,
      marginBottom: 8,
      fontFamily: "QuicksandSemibold",
    },
    subtitle: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: "center",
      fontFamily: "QuicksandMedium",
    },
  });
