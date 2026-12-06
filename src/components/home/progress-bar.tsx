import { colors, fonts } from "@/theme/tokens";
import { StyleSheet, Text, View } from "react-native";
interface ProgressBarProps {
  progress: number;
  target: number;
}

export function SubjectProgressBar({ progress, target }: ProgressBarProps) {
  const percentage = Math.max(
    Math.min(Math.max((progress / target) * 100, 0), 100),
    10,
  );

  return (
    <View style={progressStyles.container}>
      {/* Background track with fill */}
      <View style={[progressStyles.track, { height: 18 }]}>
        <View
          style={[
            progressStyles.fill,
            {
              width: `${percentage}%`,
              backgroundColor: colors.primaryBorder + "80",
            },
          ]}
        ></View>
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
export function LessonProgressBar({ progress, target }: ProgressBarProps) {
  const percentage = Math.max(
    Math.min(Math.max((progress / target) * 100, 0), 100),
    10,
  );

  return (
    <View style={progressStyles.container}>
      {/* Background track with fill */}
      <View style={[progressStyles.track, { height: 20 }]}>
        <View
          style={[
            progressStyles.fill,
            {
              width: `${percentage}%`,
              backgroundColor: colors.primaryDark,
            },
          ]}
        ></View>
        <Text
          style={[
            progressStyles.text,
            { color: percentage > 50 ? colors.primaryBg : colors.ink300 },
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
    height: 20,
    borderRadius: 10,
    overflow: "hidden",
    justifyContent: "center",
    position: "relative",
    backgroundColor: colors.white,
  },
  fill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 10,
  },
  text: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    textAlign: "center",
    zIndex: 1,
  },
});
