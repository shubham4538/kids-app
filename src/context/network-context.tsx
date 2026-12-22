import { onlineManager } from "@tanstack/react-query";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState } from "react-native";

type NetworkContextValue = {
  isOnline: boolean;
  checkNow: () => Promise<boolean>;
};

const NetworkContext = createContext<NetworkContextValue>({
  isOnline: true,
  checkNow: async () => true,
});

const PROBE_URL = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/`;

async function probeConnectivity(): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    // Any HTTP response (even 401/404) confirms network reachability
    await fetch(PROBE_URL, { method: "HEAD", signal: controller.signal });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export function NetworkProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(true);
  const checkingRef = useRef(false);

  const checkNow = useCallback(async () => {
    if (checkingRef.current) return isOnline;
    checkingRef.current = true;
    try {
      const ok = await probeConnectivity();
      setIsOnline(ok);
      onlineManager.setOnline(ok);
      return ok;
    } finally {
      checkingRef.current = false;
    }
  }, [isOnline]);

  // Initial check + check whenever app returns to foreground
  useEffect(() => {
    checkNow();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") checkNow();
    });
    return () => sub.remove();
  }, [checkNow]);

  // Poll faster while offline so we recover immediately once back online
  useEffect(() => {
    const ms = isOnline ? 20000 : 5000;
    const id = setInterval(() => {
      if (AppState.currentState === "active") checkNow();
    }, ms);
    return () => clearInterval(id);
  }, [isOnline, checkNow]);

  return (
    <NetworkContext.Provider value={{ isOnline, checkNow }}>
      {children}
    </NetworkContext.Provider>
  );
}

export const useOnline = () => useContext(NetworkContext);
