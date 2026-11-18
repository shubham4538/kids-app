import { useEffect, useState } from "react";

export function useCountdown(targetIso: string | null) {
  const [msLeft, setMsLeft] = useState(0);

  useEffect(() => {
    if (!targetIso) {
      setMsLeft(0);
      return;
    }
    const tick = () =>
      setMsLeft(Math.max(0, new Date(targetIso).getTime() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  return msLeft;
}

export function formatMs(ms: number) {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
