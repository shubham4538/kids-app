import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Avatar from "@/components/avatar";
import StateView from "@/components/layouts/state-view";
import SubjectsLayout from "@/components/layouts/subjects-layout";
import { useHomeData } from "@/hooks/use-learning";
import { feedback } from "@/lib/feedback";
import { greetingFor } from "@/lib/functions/time-left";
import {
  borders,
  colors,
  fonts,
  fontSizes,
  radii,
  sizes,
  spacing,
} from "@/theme/tokens";

export default function HomeScreen() {
  const home = useHomeData();
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    await Promise.all([home.refetch()]);
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            colors={[colors.accent]}
          />
        }
      >
        <View style={styles.greetingRow}>
          <Pressable
            onPress={() => {
              feedback.tap();
              router.navigate("/profile");
            }}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
          >
            <Avatar
              uri={home.user?.avatar_url}
              size={sizes.avatarSm + spacing.sm}
            />
          </Pressable>
          <View style={styles.greetingText}>
            <Text style={styles.greeting}>{greetingFor(new Date())},</Text>
            <Text style={styles.name} numberOfLines={1}>
              {home.user?.full_name ?? "Friend"}
            </Text>
          </View>
        </View>

        {/* Text Lesson Result */}
        {/* <Pressable onPress={() => feedback.wrong()}>
          <Pressable onPress={() => router.push("/screens/lesson-result")}>
          <Text>Result</Text>
        </Pressable> */}

        {home.error && !home.subjects ? (
          <StateView kind="error" onRetry={() => home.refetch()} />
        ) : (
          home.subjects && <SubjectsLayout subjects={home.subjects} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing["4xl"],
    gap: spacing.xl,
  },
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  greetingText: {
    flex: 1,
  },
  greeting: {
    fontFamily: fonts.medium,
    fontSize: fontSizes.md,
    color: colors.textMuted,
  },
  name: {
    fontFamily: fonts.bold,
    fontSize: 24,
    color: colors.text,
  },
  deletionBanner: {
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: borders.hairline,
    borderColor: colors.dangerBorder,
    backgroundColor: colors.dangerSoft,
  },
  deletionText: {
    fontFamily: fonts.semibold,
    fontSize: fontSizes.sm,
    color: colors.danger,
  },
});
