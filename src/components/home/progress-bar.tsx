import { useColors } from "@/constants/colors";
import { StyleSheet, Text, View } from "react-native";
interface ProgressBarProps {
  progress: number;
  target: number;
}

export function QuestProgressBar({ progress, target }: ProgressBarProps) {
  const colors = useColors();
  const percentage = Math.min(Math.max((progress / target) * 100, 0), 100);

  return (
    <View style={progressStyles.container}>
      {/* Background track with fill */}
      <View
        style={[progressStyles.track, { backgroundColor: colors.surfaceAlt }]}
      >
        <View
          style={[
            progressStyles.fill,
            {
              width: `${percentage}%`,
              backgroundColor: colors.primary + "90",
            },
          ]}
        />
        <Text
          style={[
            progressStyles.text,
            { color: percentage > 50 ? colors.primaryBg : colors.textMuted },
          ]}
        >
          {progress} / {target}
        </Text>
      </View>
    </View>
  );
}

const progressStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  track: {
    flex: 1,
    height: 18,
    borderRadius: 10,
    overflow: "hidden",
    justifyContent: "center",
    position: "relative",
  },
  fill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 10,
  },
  text: {
    fontFamily: "QuicksandBold",
    fontSize: 11,
    textAlign: "center",
    zIndex: 1,
  },
});
