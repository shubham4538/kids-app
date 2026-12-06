import { colors, fonts } from "@/theme/tokens";
import { FontAwesome6 } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import { LessonProgressBar } from "../home/progress-bar";
import ButtonPrimaryAnimated from "../ui/buttons/ButtonPrimaryAnimated";
import ButtonSmall from "../ui/buttons/button-main";

export interface CompletedSectionCardProps {
  title?: string;
  statusLabel?: string;
  onPressReview?: () => void;
  style?: ViewStyle;
}

export const CompletedSectionCard: React.FC<CompletedSectionCardProps> = ({
  title = "Section 1",
  statusLabel = "COMPLETED!",
  onPressReview,
  style,
}) => {
  return (
    <View style={[styles.completedCard, style]}>
      {/* Subtle diagonal gloss stripe */}
      <View pointerEvents="none" style={styles.diagonalSheen} />

      <View style={styles.completedLeft}>
        <Text style={styles.sectionTitle}>{title}</Text>

        <View style={styles.completedStatusRow}>
          <FontAwesome6
            name={"check-circle"}
            size={20}
            color={colors.success}
          />
          <Text style={styles.completedStatusText}>{statusLabel}</Text>
        </View>
      </View>

      <ButtonSmall title="REVIEW" onPress={onPressReview}></ButtonSmall>
    </View>
  );
};

export interface ActiveSectionCardProps {
  title?: string;
  currentProgress?: number;
  totalProgress?: number;
  timeSpent: string;
  onPressContinue?: () => void;
}

export const ActiveSectionCard: React.FC<ActiveSectionCardProps> = ({
  title = "Section 2",
  currentProgress = 0,
  totalProgress = 30,
  timeSpent,
  onPressContinue,
}) => {
  const safeTotal = Math.max(1, totalProgress);
  const clampedCurrent = Math.max(0, Math.min(currentProgress, safeTotal));

  return (
    <View style={styles.activeCard}>
      {/* Left Content Column (flex: 1 so it stretches seamlessly when mascotSource is omitted) */}
      <View style={styles.activeLeftContent}>
        <View>
          <Text style={styles.sectionTitle}>{title}</Text>

          <Text style={styles.timeText}>Time Spent {timeSpent}</Text>
          <LessonProgressBar progress={clampedCurrent} target={safeTotal} />
        </View>

        <ButtonPrimaryAnimated
          title={"CONTINUE"}
          height={44}
          fontSize={15}
          onPress={onPressContinue}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
  },

  /* Card 1: Completed Section */
  completedCard: {
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.border,
    paddingVertical: 18,
    paddingHorizontal: 20,
    overflow: "hidden",
  },
  diagonalSheen: {
    position: "absolute",
    top: -30,
    right: 95,
    width: 56,
    height: 180,
    backgroundColor: "rgba(245, 245, 245, 0.75)",
    transform: [{ rotate: "24deg" }],
  },
  completedLeft: {
    flex: 1,
    paddingRight: 12,
  },
  sectionTitle: {
    fontSize: 22,
    fontFamily: fonts.bold,
    color: colors.secondary,
    letterSpacing: -0.3,
  },
  timeText: {
    color: colors.ink500,
    fontSize: 14,
    fontFamily: fonts.semibold,
    marginTop: 10,
    marginBottom: 4,
  },
  completedStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 8,
  },
  completedStatusText: {
    fontSize: 13,
    fontFamily: fonts.bold,
    color: colors.success,
    letterSpacing: 0.6,
  },

  /* Card 2: Active Section */
  activeCard: {
    flexDirection: "row",
    backgroundColor: colors.primaryBg + "90",
    borderRadius: 20,
    padding: 18,
  },
  activeLeftContent: {
    flex: 1,
    justifyContent: "space-between",
    gap: 10,
  },
});
