import { AudioPlayer, createAudioPlayer } from "expo-audio";

import { settingsService } from "@/services/setting-service";

export type AudioType = "click" | "next" | "whoosh" | "correct" | "wrong";

// Map sound names to their local asset files using require()
const SOUND_MAP: Record<AudioType, number> = {
  click: require("@/assets/sounds/click.mp3"),
  next: require("@/assets/sounds/click.mp3"),
  whoosh: require("@/assets/sounds/click.mp3"),
  correct: require("@/assets/sounds/correct.wav"),
  wrong: require("@/assets/sounds/wrong.wav"),
};

export const audioService = {
  play: async (type: AudioType): Promise<void> => {
    // 1. Check global toggle from settings service
    if (!settingsService.get("soundEnabled")) return;

    const source = SOUND_MAP[type];
    if (!source) {
      console.warn(`Sound asset for type "${type}" not found.`);
      return;
    }

    try {
      // 2. Create player imperatively
      const player: AudioPlayer = createAudioPlayer(source);

      // Play sound
      player.play();

      // 3. Clean up memory once playback finishes to prevent leaks
      const subscription = player.addListener(
        "playbackStatusUpdate",
        (status) => {
          if (status.didJustFinish) {
            player.release(); // Free native memory
            subscription.remove();
          }
        },
      );
    } catch (error) {
      console.warn(`Failed to play sound "${type}":`, error);
    }
  },
};
