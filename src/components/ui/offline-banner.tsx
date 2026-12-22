import { WifiOff } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useOnline } from "@/context/network-context";
import { fonts } from "@/theme/tokens";

export default function OfflineBanner() {
  const { isOnline } = useOnline();
  const insets = useSafeAreaInsets();

  if (isOnline) return null;

  return (
    <Animated.View
      entering={FadeInUp.duration(200)}
      exiting={FadeOutUp.duration(200)}
      style={[styles.wrap, { paddingTop: Math.max(insets.top, 8) }]}
      pointerEvents="none"
    >
      <View style={styles.pill}>
        <WifiOff size={15} color="#FFFFFF" />
        <Text style={styles.text}>You are offline</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 999,
    alignItems: "center",
    paddingBottom: 6,
    paddingHorizontal: 16,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#DC2626",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    shadowColor: "#000000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  text: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: "#FFFFFF",
  },
});
