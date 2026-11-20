import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeInDown, ZoomIn } from "react-native-reanimated";

import SafeLayout from "@/components/layouts/safe-layout";
import ButtonPrimaryAnimated from "@/components/ui/buttons/ButtonPrimaryAnimated";
import { colors, fonts, fontSizes } from "@/theme/tokens";

export default function LessonResultScreen() {
  return (
    <SafeLayout>
      <View style={styles.content}>
        <Animated.View
          entering={ZoomIn.springify().damping(50)}
          style={styles.badge}
        >
          <Ionicons name="checkmark" size={72} color={colors.green} />
        </Animated.View>

        <Animated.Text entering={FadeInDown.delay(300)} style={styles.title}>
          Lesson complete!
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(500)} style={styles.sub}>
          Great work. Your next lesson is ready.
        </Animated.Text>
      </View>

      <Animated.View entering={FadeIn.delay(800)}>
        <ButtonPrimaryAnimated title="Continue" onPress={() => router.back()} />
      </Animated.View>
    </SafeLayout>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8 },
  badge: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 4,
    borderColor: colors.green,
    backgroundColor: colors.successBg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: fontSizes["3xl"],
    fontFamily: fonts.bold,
    color: colors.text,
    textAlign: "center",
  },
  sub: {
    fontSize: fontSizes.base,
    fontFamily: fonts.medium,
    color: colors.textMuted,
    textAlign: "center",
  },
});
