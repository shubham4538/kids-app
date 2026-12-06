import { Stack } from "expo-router";

export default function TabLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />

        {/* <Stack.Screen
          name="modification/settings"
          options={{ animation: "fade_from_bottom", presentation:"" }}
        /> */}
      </Stack>
      {/* <StreakPopup event={event} onClose={clear} /> */}
    </>
  );
}
