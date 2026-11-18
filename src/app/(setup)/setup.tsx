import SetupLayout from "./layout/setup-layout";

import questions from "@/data/questions.json";
import { router } from "expo-router";

export default function DetailsScreen() {
  const onComplete = () => {
    router.push("/(setup)/animation");
  };

  return (
    <SetupLayout
      heading={"A few quick questions\nbefore we begin our\nJourney"}
      questions={questions}
      onComplete={onComplete}
      storageKey={"setupAnswers"}
    ></SetupLayout>
  );
}
