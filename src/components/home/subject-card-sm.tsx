import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useColors } from "@/constants/colors";
import { Subject } from "@/lib/types/subject";

interface SmallSubjectCardProps {
  subject: Subject;
  onPress?: () => void;
}

export default function SmallSubjectCard({
  subject,
  onPress,
}: SmallSubjectCardProps) {
  const colors = useColors();
  const styles = createStyles(colors);

  return (
    <TouchableOpacity
      style={styles.smallCard}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons
          name={subject.slug === "maths" ? "calculator" : "book-open-variant"}
          size={26}
          color="#3B82F6"
        />
      </View>

      <Text style={styles.smallTitle}>{subject.name}</Text>

      <Text style={styles.smallSubText}>
        {subject.completedLessons ?? 0} chapters
      </Text>
    </TouchableOpacity>
  );
}

const createStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    smallCard: {
      width: "48%",
      backgroundColor: colors.background,
      borderRadius: 18,
      padding: 18,
      borderWidth: 2,
      borderColor: colors.border,
    },
    iconContainer: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: "#EFF6FF",
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 12,
    },
    smallTitle: {
      fontSize: 16,
      fontFamily: "QuicksandBold",
      color: "#0F172A",
      marginBottom: 2,
    },
    smallSubText: {
      fontSize: 12,
      fontFamily: "QuicksandMedium",
      color: "#64748B",
    },
  });
