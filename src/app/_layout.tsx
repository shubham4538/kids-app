import AsyncStorage from "@react-native-async-storage/async-storage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import Toast from "react-native-toast-message";

import StateView from "@/components/layouts/state-view";
import { toastConfig } from "@/components/modals/toast-config";
import { AuthProvider, useAuth } from "@/context/auth-context";
import { useUser } from "@/hooks/use-user";
import { notifications } from "@/lib/notifications";
import { useAppStateFocus } from "@/utils/app-state-focus";

// Notification channels, tap handling and reminder syncing
notifications.start();

export function RootLayout() {
  const { data: user, isLoading } = useUser();
  const { session, loading } = useAuth();
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean | null>(
    null,
  );
  const loggedIn = !!session;

  useEffect(() => {
    // AsyncStorage.removeItem("hasSeenOnboarding");
    // AsyncStorage.removeItem("userDetails");
    // AsyncStorage.removeItem("setupAnswers");
    AsyncStorage.getItem("hasSeenOnboarding").then((value) => {
      setHasSeenOnboarding(value === "true");
    });
  }, []);

  // const setupComplete = !!user?.setup_complete;
  const setupComplete = true;

  if (loading || isLoading) return <StateView kind="loading"></StateView>;

  return (
    <Stack screenOptions={{ headerShown: false, statusBarHidden: true }}>
      <Stack.Protected guard={!hasSeenOnboarding && !loggedIn}>
        <Stack.Screen name="(onboarding)" />
      </Stack.Protected>

      <Stack.Protected guard={!loggedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={loggedIn && !setupComplete}>
        <Stack.Screen name="(setup)" />
      </Stack.Protected>

      <Stack.Protected guard={loggedIn && setupComplete}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function TabLayout() {
  const queryClient = new QueryClient();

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
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RootLayout />
        <Toast config={toastConfig} />
      </AuthProvider>
    </QueryClientProvider>
  );
}
