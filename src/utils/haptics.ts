import * as Haptics from "expo-haptics";
import { Vibration } from "react-native";

import { settingsService } from "@/services/setting-service";

export type HapticType =
  | "light"
  | "medium"
  | "heavy"
  | "success"
  | "warning"
  | "error"
  | "selection";

const triggerExpoHaptic = (type: HapticType) => {
  switch (type) {
    case "light":
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      break;
    case "medium":
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      break;
    case "heavy":
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      break;
    case "success":
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      break;
    case "warning":
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      break;
    case "error":
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      break;
    case "selection":
      Haptics.selectionAsync();
      break;
  }
};

const triggerFallbackVibration = (type: HapticType) => {
  switch (type) {
    case "light":
      Vibration.vibrate(10);
      break;
    case "selection":
      Vibration.vibrate(15);
      break;
    case "medium":
      Vibration.vibrate(30);
      break;
    case "heavy":
      Vibration.vibrate(50);
      break;
    case "success":
      Vibration.vibrate([0, 30, 60, 30]);
      break;
    case "warning":
      Vibration.vibrate([0, 50, 100, 50]);
      break;
    case "error":
      Vibration.vibrate([0, 80, 100, 80, 100, 80]);
      break;
  }
};

export const haptics = {
  // Expose getter/setter for convenience if needed in settings UI
  // getEnabled: (): boolean => settingsService.get("hapticsEnabled"),
  // setEnabled: async (enabled: boolean): Promise<void> => {
  //   await settingsService.set("hapticsEnabled", enabled);
  // },

  trigger: (type: HapticType = "medium") => {
    // Check global toggle from settings service
    if (!settingsService.get("hapticsEnabled")) return;

    try {
      if (Haptics) {
        triggerExpoHaptic(type);
      } else {
        triggerFallbackVibration(type);
      }
    } catch (error) {
      console.warn("Haptics failed, falling back to Vibration", error);
      triggerFallbackVibration(type);
    }
  },
};
