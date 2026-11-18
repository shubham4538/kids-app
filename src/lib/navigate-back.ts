import { useCallback, useEffect } from "react";
import { Alert, BackHandler } from "react-native";

export function useBackConfirm(onConfirm: () => void, enabled = true) {
  const confirmBack = useCallback(() => {
    Alert.alert(
      "Leave this lesson?",
      "Your progress in this lesson will be lost.",
      [
        { text: "Stay", style: "cancel" },
        { text: "Leave", style: "destructive", onPress: onConfirm },
      ],
    );
  }, [onConfirm]);

  useEffect(() => {
    if (!enabled) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      confirmBack();
      return true; // handled, so Android doesn't leave by itself
    });
    return () => sub.remove();
  }, [enabled, confirmBack]);

  return confirmBack;
}
