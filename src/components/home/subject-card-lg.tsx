import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { formatTime } from "@/lib/functions/time-left";
import { Subject } from "@/services/user-subjects";
import { colors, fonts } from "@/theme/tokens";
import { SubjectProgressBar } from "./progress-bar";

interface ActiveSubjectCardProps {
  subject: Subject;
  onPress?: () => void;
}

export default function ActiveSubjectCard({
  subject,
  onPress,
}: ActiveSubjectCardProps) {
  return (
    <View style={styles.activeSection}>
      {/* <Text style={styles.sectionHeader}>Continue learning</Text> */}
      <TouchableOpacity
        style={styles.activeCard}
        activeOpacity={0.9}
        onPress={onPress}
      >
        <View style={styles.activeContent}>
          <View style={styles.activeTextContainer}>
            {/* <Text style={styles.activeSubText}>CURRENT SUBJECT</Text> */}
            <Text style={styles.activeTitle}>{subject.name}</Text>
            <Text style={styles.activeMeta}>
              {subject.completedLessons} Lessons completed
            </Text>
          </View>
          <View style={styles.playButton}>
            <Ionicons name="play" size={28} color={colors.primary} />
          </View>
        </View>
        <Text style={styles.timeText}>
          Time Spent {formatTime(subject.timeSpentSeconds)}
        </Text>

        {/* Progress Bar */}
        <SubjectProgressBar
          progress={subject.completedLessons}
          target={subject.totalLessons}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  activeSection: {
    marginVertical: 8,
  },
  sectionHeader: {
    fontSize: 20,
    fontFamily: "QuicksandBold",
    color: colors.secondary,
    marginBottom: 12,
  },
  activeCard: {
    gap: 10,
    borderRadius: 18,
    padding: 18,
    // elevation: 11,
    backgroundColor: colors.primary,
    shadowColor: colors.lavenderDark,
  },
  activeContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  activeTextContainer: {
    flex: 1,
    gap: 5,
  },
  activeSubText: {
    color: colors.textWhiteDark,
    fontSize: 12,
    fontFamily: "QuicksandBold",
    letterSpacing: 0.8,
  },
  activeTitle: {
    color: colors.textLight,
    fontSize: 24,
    fontFamily: "QuicksandBold",
  },
  activeMeta: {
    color: colors.textLight,
    fontSize: 14,
    fontFamily: fonts.semibold,
  },
  timeText: {
    color: colors.gray100,
    fontSize: 13,
    fontFamily: fonts.medium,
  },
  playButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.textLight,
    justifyContent: "center",
    alignItems: "center",
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  progressBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 3,
  },
  progressText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});
