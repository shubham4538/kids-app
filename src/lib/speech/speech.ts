import { settingsService } from "@/services/setting-service";
import * as Speech from "expo-speech";

const speakable = (text: string) =>
  text
    .replace(/___+/g, "blank")
    .replace(/×/g, " times ")
    .replace(/÷/g, " divided by ")
    .replace(/\s-\s/g, " minus ")
    .replace(/\s\+\s/g, " plus ")
    .replace(/=/g, " equals ");

export function speak(text: string, language = "en-US") {
  if (!text || !settingsService.get("speechEnabled")) return;
  Speech.stop();
  Speech.speak(speakable(text), { language, rate: 0.85, pitch: 1.05 });
}

export const stopSpeaking = () => Speech.stop();
