import { FontAwesome6 } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";

import { router } from "expo-router";
import ProgressBar from "./progress-bar";

type SetupHeaderProps = {
  started: boolean;
  current: number;
  total: number;
  onBack?: () => void;
  hearts?: number;
};

export default function ProgressHeader({
  started,
  current,
  total,
  onBack = router.back,
  hearts,
}: SetupHeaderProps) {
  return (
    <View style={styles.header}>
      <Pressable style={styles.backButton} onPress={onBack}>
        <FontAwesome6 name="xmark" size={25} color="#242424" />
      </Pressable>

      <View style={styles.progressContainer}>
        {started && (
          <ProgressBar
            current={current + 1}
            total={total}
            trackColor="#efe6ff"
            progressColor="#8D56EB"
          />
        )}
      </View>
      {/* <Pressable style={styles.backButton}>
        <FontAwesome6 name="heart" size={25} color="#242424" />
        <Text>{hearts ?? 0}</Text>
      </Pressable> */}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 10,
    gap: 14,
  },

  backButton: {
    width: 35,
    height: 35,
    alignItems: "center",
    justifyContent: "center",
  },

  progressContainer: {
    flex: 1,
  },
});
