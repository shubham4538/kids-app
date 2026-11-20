import { fonts } from "@/theme/tokens";
import React from "react";
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

export interface CompletedSectionCardProps {
  title?: string;
  statusLabel?: string;
  buttonLabel?: string;
  onPressReview?: () => void;
  style?: ViewStyle;
}

export const CompletedSectionCard: React.FC<CompletedSectionCardProps> = ({
  title = "Section 1",
  statusLabel = "COMPLETED!",
  buttonLabel = "REVIEW",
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
          <View style={styles.checkBadge}>
            <Text style={styles.checkIcon}>✓</Text>
          </View>
          <Text style={styles.completedStatusText}>{statusLabel}</Text>
        </View>
      </View>

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPressReview}
        style={styles.reviewButton}
      >
        <Text style={styles.reviewButtonText}>{buttonLabel}</Text>
      </TouchableOpacity>
    </View>
  );
};

export interface ActiveSectionCardProps {
  title?: string;
  currentProgress?: number;
  totalProgress?: number;
  buttonLabel?: string;
  speechText?: string;
  timeSpent: number;
  mascotSource?: ImageSourcePropType;
  onPressContinue?: () => void;
  style?: ViewStyle;
}

export const ActiveSectionCard: React.FC<ActiveSectionCardProps> = ({
  title = "Section 2",
  currentProgress = 0,
  totalProgress = 30,
  buttonLabel = "CONTINUE",
  speechText = "한국어를 배우기 시작해요.",
  mascotSource,
  timeSpent,
  onPressContinue,
  style,
}) => {
  const safeTotal = Math.max(1, totalProgress);
  const clampedCurrent = Math.max(0, Math.min(currentProgress, safeTotal));
  const fillPercent = Math.max(10, (clampedCurrent / safeTotal) * 100);

  return (
    <View style={[styles.activeCard, style]}>
      {/* Left Content Column (flex: 1 so it stretches seamlessly when mascotSource is omitted) */}
      <View style={styles.activeLeftContent}>
        <View>
          <Text style={styles.sectionTitle}>{title}</Text>

          <Text>Time Spent {timeSpent}</Text>

          {/* Progress Bar + Trophy Cap Row */}
          <View style={styles.progressRow}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${fillPercent}%` }]}>
                <View style={styles.progressHighlight} />
              </View>
              <Text style={styles.progressCounterText}>
                {clampedCurrent} / {totalProgress}
              </Text>
            </View>

            <View style={styles.trophyWrapper}>
              <Text style={styles.trophyEmoji}>🏆</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onPressContinue}
          style={styles.continueButton}
        >
          <Text style={styles.continueButtonText}>{buttonLabel}</Text>
        </TouchableOpacity>
      </View>

      {/* Optional Right Column: Speech Bubble + Mascot Image */}
      {Boolean(mascotSource) && (
        <View style={styles.activeRightMascotColumn}>
          {Boolean(speechText) && (
            <View style={styles.speechBubbleWrapper}>
              <View style={styles.speechBubble}>
                <Text style={styles.speechBubbleText}>{speechText}</Text>
              </View>
              <View style={styles.speechTail} />
            </View>
          )}

          <Image
            source={mascotSource!}
            resizeMode="contain"
            style={styles.mascotImage}
          />
        </View>
      )}
    </View>
  );
};

// export default function SectionCardsScreen() {
//   return (
//     <View style={styles.container}>
//       <CompletedSectionCard
//         title="Section 1"
//         statusLabel="COMPLETED!"
//         buttonLabel="REVIEW"
//         onPressReview={() => {}}
//       />

//       <ActiveSectionCard
//         title="Section 2"
//         currentProgress={0}
//         totalProgress={30}
//         buttonLabel="CONTINUE"
//         speechText="한국어를 배우기 시작해요."
//         onPressContinue={() => {}}
//       />
//     </View>
//   );
// }

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
    backgroundColor: "#FFFFFF",
  },

  /* ---------------- Card 1: Completed Section ---------------- */
  completedCard: {
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: "#E5E5E5",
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
    color: "#3C3C3C",
    letterSpacing: -0.3,
  },
  completedStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 8,
  },
  checkBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#58CC02",
    alignItems: "center",
    justifyContent: "center",
  },
  checkIcon: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
  },
  completedStatusText: {
    fontSize: 13,
    fontFamily: fonts.bold,
    color: "#58CC02",
    letterSpacing: 0.6,
  },
  reviewButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: "#E5E5E5",
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  reviewButtonText: {
    fontSize: 13,
    fontFamily: fonts.bold,
    color: "#1CB0F6",
    letterSpacing: 0.8,
  },

  /* ---------------- Card 2: Active Section ---------------- */
  activeCard: {
    flexDirection: "row",
    alignItems: "stretch",
    backgroundColor: "#E1F5FE",
    borderRadius: 20,
    padding: 18,
    minHeight: 196,
    gap: 12,
  },
  activeLeftContent: {
    flex: 1,
    justifyContent: "space-between",
    gap: 20,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  progressTrack: {
    position: "relative",
    flex: 1,
    height: 22,
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    padding: 2,
  },
  progressFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "#58CC02",
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingTop: 4,
  },
  progressHighlight: {
    height: 4,
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.35)",
  },
  progressCounterText: {
    textAlign: "center",
    fontSize: 12,
    fontFamily: fonts.semibold,
    color: "#AFAFAF",
  },
  trophyWrapper: {
    marginLeft: -6,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#58CC02",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#E1F5FE",
  },
  trophyEmoji: {
    fontSize: 15,
  },
  continueButton: {
    width: "100%",
    backgroundColor: "#1CB0F6",
    borderRadius: 14,
    borderBottomWidth: 4,
    borderBottomColor: "#1899D6",
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  continueButtonText: {
    fontSize: 14,
    fontFamily: fonts.bold,
    color: "#FFFFFF",
    letterSpacing: 0.8,
  },

  /* Optional Right Mascot & Speech Bubble */
  activeRightMascotColumn: {
    width: 138,
    alignItems: "center",
    justifyContent: "space-between",
  },
  speechBubbleWrapper: {
    alignItems: "flex-start",
    width: "100%",
  },
  speechBubble: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  speechBubbleText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#4B4B4B",
    lineHeight: 16,
  },
  speechTail: {
    width: 0,
    height: 0,
    marginLeft: 24,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 8,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: "#FFFFFF",
  },
  mascotImage: {
    width: 104,
    height: 104,
    marginTop: 4,
  },
});
