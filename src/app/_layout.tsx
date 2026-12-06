import AsyncStorage from "@react-native-async-storage/async-storage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import Toast from "react-native-toast-message";

import StateView from "@/components/layouts/state-view";
import { toastConfig } from "@/components/modals/toast-config";
import { AuthProvider, useAuth } from "@/context/auth-context";
import { useKids } from "@/hooks/use-kids";
import { useUser } from "@/hooks/use-user";
import { notifications } from "@/lib/notifications";
import { useAppStateFocus } from "@/utils/app-state-focus";
import { ParentLockProvider, useParentLock } from "@/utils/parent-lock-state";
import { GestureHandlerRootView } from "react-native-gesture-handler";

// Notification channels, tap handling and reminder syncing
notifications.start();

export function RootLayout() {
  const { session, loading } = useAuth();
  const loggedIn = !!session;

  const { data: kids, isLoading: isKidsLoading } = useKids();
  const needsPick =
    loggedIn && !!kids && kids.kids.length > 1 && !kids.activeId;
  const { data: user, isLoading } = useUser();
  // const setupComplete = !!user?.setup_complete;
  const setupComplete = true;

  const { unlocked } = useParentLock();

  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean | null>(
    null,
  );

  useEffect(() => {
    // AsyncStorage.removeItem("hasSeenOnboarding");
    // AsyncStorage.removeItem("userDetails");
    // AsyncStorage.removeItem("setupAnswers");
    AsyncStorage.getItem("hasSeenOnboarding").then((value) => {
      setHasSeenOnboarding(value === "true");
    });
  }, []);

  console.log(
    "kids:",
    kids?.kids.length,
    "active:",
    kids?.activeId,
    "needsPick:",
    needsPick,
  );

  if (loading || (loggedIn && (isLoading || isKidsLoading)))
    return <StateView kind="loading" />;

  return (
    <Stack screenOptions={{ headerShown: false, statusBarHidden: true }}>
      <Stack.Protected guard={!hasSeenOnboarding && !loggedIn}>
        <Stack.Screen name="(onboarding)" />
      </Stack.Protected>

      <Stack.Protected guard={!loggedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={loggedIn && !needsPick && !setupComplete}>
        <Stack.Screen name="(setup)" />
      </Stack.Protected>

      <Stack.Protected guard={loggedIn && !needsPick && setupComplete}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>

      <Stack.Protected guard={loggedIn && unlocked}>
        <Stack.Screen name="(parent)" />
      </Stack.Protected>

      <Stack.Protected guard={loggedIn}>
        <Stack.Screen name="select-kid" />
      </Stack.Protected>
    </Stack>
  );
}

export default function TabLayout() {
  const [queryClient] = useState(() => new QueryClient());

  const [fontsLoaded] = useFonts({
    QuicksandLight: require("@/assets/fonts/Quicksand-Light.ttf"),
    QuicksandRegular: require("@/assets/fonts/Quicksand-Regular.ttf"),
    QuicksandMedium: require("@/assets/fonts/Quicksand-Medium.ttf"),
    QuicksandSemibold: require("@/assets/fonts/Quicksand-SemiBold.ttf"),
    QuicksandBold: require("@/assets/fonts/Quicksand-Bold.ttf"),
  });

  useAppStateFocus();
  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ParentLockProvider>
            <RootLayout />
            <Toast config={toastConfig} />
          </ParentLockProvider>
        </AuthProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
