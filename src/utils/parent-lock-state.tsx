import { createContext, ReactNode, useContext, useState } from "react";

const Ctx = createContext({
  unlocked: false,
  unlock: () => {},
  lock: () => {},
});
export const useParentLock = () => useContext(Ctx);

export function ParentLockProvider({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  return (
    <Ctx.Provider
      value={{
        unlocked,
        unlock: () => setUnlocked(true),
        lock: () => setUnlocked(false),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
