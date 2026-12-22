import AsyncStorage from "@react-native-async-storage/async-storage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { ErrorBoundaryProps, router, Stack } from "expo-router";
import { AlertTriangle } from "lucide-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

import StateView from "@/components/layouts/state-view";
import { toastConfig } from "@/components/modals/toast-config";
import ButtonPrimaryAnimated from "@/components/ui/buttons/ButtonPrimaryAnimated";
import OfflineBanner from "@/components/ui/offline-banner";
import { AuthProvider, useAuth } from "@/context/auth-context";
import { NetworkProvider } from "@/context/network-context";
import { useKids } from "@/hooks/use-kids";
import { notifications } from "@/lib/notifications";
import { colors, fonts } from "@/theme/tokens";
import { useAppStateFocus } from "@/utils/app-state-focus";
import { ParentLockProvider, useParentLock } from "@/utils/parent-lock-state";

// Notification channels, tap handling and reminder syncing
notifications.start();

export function RootLayout() {
  const { session, loading } = useAuth();
  const loggedIn = !!session;

  const { data: kids, isLoading: isKidsLoading } = useKids(loggedIn);
  const hasKids = (kids?.kids.length ?? 0) > 0;
  const needsPick =
    loggedIn && !!kids && kids.kids.length > 1 && !kids.activeId;

  const { unlocked, deviceMode, ready } = useParentLock();
  const locked = deviceMode === "parent" && !unlocked;

  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean | null>(
    null,
  );

  useEffect(() => {
    AsyncStorage.getItem("hasSeenOnboarding").then((value) => {
      setHasSeenOnboarding(value === "true");
    });
  }, []);

  if (
    loading ||
    !ready ||
    hasSeenOnboarding === null ||
    (loggedIn && isKidsLoading)
  )
    return <StateView kind="loading" />;

  return (
    <Stack screenOptions={{ headerShown: false, statusBarHidden: true }}>
      <Stack.Protected guard={!hasSeenOnboarding && !loggedIn}>
        <Stack.Screen name="(onboarding)" />
      </Stack.Protected>

      <Stack.Protected guard={!loggedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={loggedIn && !locked && hasKids && !needsPick}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>

      <Stack.Protected guard={loggedIn && !locked && hasKids}>
        <Stack.Screen name="select-kid" />
      </Stack.Protected>

      <Stack.Protected guard={loggedIn}>
        <Stack.Screen name="parent-lock" />
      </Stack.Protected>

      <Stack.Protected guard={loggedIn && unlocked}>
        <Stack.Screen name="(parent)" />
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
        <NetworkProvider>
          <AuthProvider>
            <ParentLockProvider>
              <RootLayout />
              <OfflineBanner />
              <Toast config={toastConfig} />
            </ParentLockProvider>
          </AuthProvider>
        </NetworkProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <SafeAreaView style={styles.oopsRoot}>
      <View style={styles.oopsCard}>
        <View style={styles.oopsIconWrap}>
          <AlertTriangle size={40} color={colors.primary} />
        </View>
        <Text style={styles.oopsTitle}>Oops! Something went wrong</Text>
        <Text style={styles.oopsBody}>
          We ran into an unexpected hiccup. Tap below to try again.
        </Text>
        <View style={styles.oopsActions}>
          <ButtonPrimaryAnimated title="Try Again" onPress={retry} />
          <TouchableOpacity
            onPress={() => {
              router.replace("/");
              retry();
            }}
            style={styles.oopsHomeBtn}
            activeOpacity={0.7}
          >
            <Text style={styles.oopsHomeText}>Go Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  oopsRoot: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  oopsCard: {
    width: "100%",
    maxWidth: 340,
    alignItems: "center",
    gap: 12,
  },
  oopsIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryBg,
    borderWidth: 2,
    borderColor: colors.primaryBorder,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  oopsTitle: {
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.text,
    textAlign: "center",
  },
  oopsBody: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 8,
  },
  oopsActions: {
    alignSelf: "stretch",
    gap: 12,
  },
  oopsHomeBtn: {
    paddingVertical: 10,
    alignItems: "center",
  },
  oopsHomeText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.textSecondary,
  },
});
