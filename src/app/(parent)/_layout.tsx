import { Stack } from "expo-router";
import { useEffect } from "react";

import { useParentLock } from "@/utils/parent-lock-state";

export default function ParentLayout() {
  const { lock } = useParentLock();
  useEffect(() => () => lock(), []);

  return <Stack screenOptions={{ headerShown: false }} />;
}
