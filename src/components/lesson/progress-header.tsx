import { FontAwesome6 } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";

import { useSpeech } from "@/lib/speech";
import { settingsService } from "@/services/setting-service";
import { colors } from "@/theme/tokens";
import { router } from "expo-router";
import { useState } from "react";
import ProgressBar from "./progress-bar";

type SetupHeaderProps = {
  started: boolean;
  current: number;
  total: number;
  onBack?: () => void;
};

export default function ProgressHeader({
  started,
  current,
  total,
  onBack = router.back,
}: SetupHeaderProps) {
  const [voiceOn, setVoiceOn] = useState(settingsService.get("speechEnabled"));
  const { stop } = useSpeech();

  const toggleVoice = async () => {
    const next = !voiceOn;
    setVoiceOn(next);
    await settingsService.set("speechEnabled", next);
    if (!next) stop();
  };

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
      <Pressable style={styles.backButton} onPress={toggleVoice}>
        {voiceOn ? (
          <FontAwesome6 name="volume-high" size={22} color={colors.sky} />
        ) : (
          <FontAwesome6 name="volume-xmark" size={22} color={colors.border} />
        )}
      </Pressable>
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
