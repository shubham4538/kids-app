import StateView from "@/components/layouts/state-view";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, router, usePathname } from "expo-router";
import { useEffect, useState } from "react";

type Step = "index" | "setup" | "animation";

async function getStep(): Promise<Step> {
  const [[, details], [, answers]] = await AsyncStorage.multiGet([
    "userDetails",
    "setupAnswers",
  ]);
  if (!details) return "index";
  if (!answers) return "setup";
  return "animation";
}

export default function SetupLayout() {
  const [step, setStep] = useState<Step | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    getStep().then(setStep);
  }, []);

  useEffect(() => {
    if (step && step !== "index") router.replace(`/(setup)/${step}`);
  }, [step]);

  // if (!step) return <StateView kind="loading" />;

  // return <Stack screenOptions={{ headerShown: false }} />;

  const ready =
    step === "index" || (step !== null && pathname.endsWith(`/${step}`));

  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      {!ready && (
        // <View style={[StyleSheet.absoluteFill, { backgroundColor: "#fff" }]}>
        <StateView kind="loading" />
        // </View>
      )}
    </>
  );
}

// import StateView from "@/components/ui/state-view";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { Stack, router } from "expo-router";
// import { useEffect, useState } from "react";

// export default function SetupLayout() {
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const checkSetup = async () => {
//       const details = await AsyncStorage.getItem("userDetails");
//       const setup = await AsyncStorage.getItem("setupAnswers");
//       console.log(details, setup);

//       if (!details) {
//         router.replace("/(setup)");
//       } else if (!setup) {
//         router.replace("/(setup)/setup");
//       } else {
//         router.replace("/(setup)/animation");
//       }

//       setLoading(false);
//     };

//     checkSetup();
//   }, []);

//   if (loading) return <StateView kind="loading" />;

//   return (
//     <Stack screenOptions={{ headerShown: false }}>
//       <Stack.Screen name="index" />
//       <Stack.Screen name="setup" />
//       <Stack.Screen name="animation" />
//     </Stack>
//   );
// }
