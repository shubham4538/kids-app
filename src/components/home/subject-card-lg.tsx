import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useColors } from "@/constants/colors";
import { Subject } from "@/lib/types/subject";
import { QuestProgressBar } from "./progress-bar";

interface ActiveSubjectCardProps {
  subject: Subject;
  onPress?: () => void;
}

export default function ActiveSubjectCard({
  subject,
  onPress,
}: ActiveSubjectCardProps) {
  const colors = useColors();
  const styles = createStyles(colors);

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

        {/* Progress Bar */}
        <QuestProgressBar progress={3} target={4}></QuestProgressBar>
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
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
      gap: 16,
      borderRadius: 18,
      padding: 18,
      elevation: 11,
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
      fontSize: 13,
      fontFamily: "QuicksandMedium",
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
