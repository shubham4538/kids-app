// lib/feedback.ts
import { VOICE_LINES } from "@/constants/feedback";
import { audioService } from "@/lib/feedback/audio";
import { haptics } from "@/lib/feedback/haptics";
import * as Speech from "expo-speech";

const pick = (lines: string[]) =>
  lines[Math.floor(Math.random() * lines.length)];

const speak = (text: string) => {
  Speech.stop();
  Speech.speak(text, { language: "en-IN", rate: 0.95, pitch: 1.1 });
};

export const feedback = {
  tap: () => {
    audioService.play("click");
    haptics.trigger("light");
  },
  select: () => {
    audioService.play("click");
    haptics.trigger("light");
  },
  next: () => audioService.play("click"),

  correct: (line?: string) => {
    audioService.play("click");
    haptics.trigger("success");
    speak(line ?? pick(VOICE_LINES.correct));
  },
  wrong: (line?: string) => {
    audioService.play("click");
    haptics.trigger("error");
    speak(line ?? pick(VOICE_LINES.wrong));
  },

  coin: () => {
    audioService.play("click");
    haptics.trigger("light");
  },
  star: () => {
    audioService.play("click");
    haptics.trigger("success");
  },
  badge: () => {
    audioService.play("click");
    haptics.trigger("success");
  },
  levelUp: (line?: string) => {
    audioService.play("click");
    haptics.trigger("success");
    speak(line ?? pick(VOICE_LINES.levelUp));
  },
  error: () => {
    audioService.play("click");
    haptics.trigger("error");
  },
};
