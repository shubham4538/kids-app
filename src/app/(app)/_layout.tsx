import { Stack } from "expo-router";

export default function TabLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />

        {/* <Stack.Screen name="settings" /> */}
        {/* <Stack.Screen
          name="screens/hearts"
          options={{ animation: "fade_from_bottom" }}
        /> */}
      </Stack>
      {/* <StreakPopup event={event} onClose={clear} /> */}
    </>
  );
}
