import { StyleSheet, View, ViewStyle } from "react-native";

type ProgressBarProps = {
  current: number;
  total: number;
  style?: ViewStyle;
  trackColor?: string;
  progressColor?: string;
};

export default function ProgressBar({
  current,
  total,
  style,
  trackColor = "#E5E7EB",
  progressColor = "#8D56EB",
}: ProgressBarProps) {
  const progress = Math.min(Math.max(current / total, 0), 1);

  return (
    <View
      style={[
        styles.track,
        {
          backgroundColor: trackColor,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.progress,
          {
            width: `${progress * 100}%`,
            backgroundColor: progressColor,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: "100%",
    height: 10,
    borderRadius: 10,
    overflow: "hidden",
  },

  progress: {
    height: "100%",
    borderRadius: 10,
  },
});
