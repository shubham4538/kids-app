import * as Speech from "expo-speech";
import { useCallback, useEffect, useState } from "react";

// makes prompts sound right when read aloud
const speakable = (text: string) =>
  text
    .replace(/___+/g, "blank")
    .replace(/×/g, " times ")
    .replace(/÷/g, " divided by ")
    .replace(/\s-\s/g, " minus ")
    .replace(/\s\+\s/g, " plus ")
    .replace(/=/g, " equals ");

export function useSpeech(language = "en-US") {
  const [speaking, setSpeaking] = useState(false);

  const stop = useCallback(() => {
    Speech.stop();
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string) => {
      Speech.stop(); // never overlap two voices
      setSpeaking(true);
      Speech.speak(speakable(text), {
        language,
        rate: 0.85, // slower for kids
        pitch: 1.05,
        onDone: () => setSpeaking(false),
        onStopped: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    },
    [language],
  );

  useEffect(() => stop, [stop]); // stop when the screen unmounts

  return { speak, stop, speaking };
}
