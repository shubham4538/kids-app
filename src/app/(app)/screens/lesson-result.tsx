import SafeLayout from "@/components/layouts/safe-layout";
import ButtonPrimaryAnimated from "@/components/ui/buttons/ButtonPrimaryAnimated";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { Text } from "react-native";

export default function LessonResult() {
  const qc = useQueryClient();
  console.log("result");

  return (
    <SafeLayout>
      <Text>Hello there</Text>
      <ButtonPrimaryAnimated onPress={() => router.back()} />
    </SafeLayout>
  );
}

// show: result.xpEarned, result.accuracy, result.timeTakenSeconds
// result.next === "revision" -> "Revision unlocked!"
// result.firstTime === false -> "No XP on replays"
