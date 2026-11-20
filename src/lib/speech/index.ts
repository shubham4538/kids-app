import { speak as speakText, stopSpeaking } from "@/lib/speech/speech";
import { useCallback, useEffect, useState } from "react";

export function useSpeech() {
  const [speaking, setSpeaking] = useState(false);

  const speak = useCallback((text: string) => {
    speakText(text);
    setSpeaking(true);
  }, []);

  const stop = useCallback(() => {
    stopSpeaking();
    setSpeaking(false);
  }, []);

  useEffect(() => stop, [stop]);
  return { speak, stop, speaking };
}
