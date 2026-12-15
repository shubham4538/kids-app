import { router } from "expo-router";

import SetupLayout from "@/components/layouts/setup-layout";
import questions from "@/data/questions.json";
import { ADD_KID_ANSWERS_KEY } from "@/lib/setup-storage";

export default function AddKidAssessmentScreen() {
  return (
    <SetupLayout
      heading={"A few quick questions\nbefore we begin their\nJourney"}
      questions={questions}
      mode="quiz"
      storageKey={ADD_KID_ANSWERS_KEY}
      onComplete={() => router.push("/(parent)/add-kid/complete")}
      onExit={() => router.back()}
    />
  );
}
