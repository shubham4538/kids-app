import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

type Mode = "parent" | "kid";

const Ctx = createContext({
  unlocked: false,
  unlock: () => {},
  lock: () => {},
  deviceMode: "kid" as Mode,
  setDeviceMode: (_m: Mode) => {},
  ready: false,
});
export const useParentLock = () => useContext(Ctx);

export function ParentLockProvider({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [deviceMode, setMode] = useState<Mode>("kid");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("deviceMode").then((v) => {
      if (v === "parent") setMode("parent");
      setReady(true);
    });
  }, []);

  const setDeviceMode = (m: Mode) => {
    setMode(m);
    AsyncStorage.setItem("deviceMode", m);
  };

  return (
    <Ctx.Provider
      value={{
        unlocked,
        unlock: () => setUnlocked(true),
        lock: () => setUnlocked(false),
        deviceMode,
        setDeviceMode,
        ready,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
