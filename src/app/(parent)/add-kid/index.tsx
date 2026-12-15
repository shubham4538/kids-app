import { router } from "expo-router";

import SetupLayout from "@/components/layouts/setup-layout";
import questions from "@/data/details.json";
import {
  ADD_KID_ANSWERS_KEY,
  ADD_KID_DETAILS_KEY,
  clearSetupData,
} from "@/lib/setup-storage";

export default function AddKidDetailsScreen() {
  const onExit = () => {
    clearSetupData(ADD_KID_DETAILS_KEY, ADD_KID_ANSWERS_KEY);
    router.back();
  };

  return (
    <SetupLayout
      heading={"Tell us about\nyour child"}
      questions={questions}
      mode="select"
      storageKey={ADD_KID_DETAILS_KEY}
      onComplete={() => router.push("/(parent)/add-kid/assessment")}
      onExit={onExit}
    />
  );
}
