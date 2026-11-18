import SetupLayout from "./layout/setup-layout";

import questions from "@/data/details.json";
import { router } from "expo-router";

export default function DetailsScreen() {
  const onComplete = () => {
    router.push("/(setup)/setup");
  };

  return (
    <SetupLayout
      heading={"Get to know you"}
      questions={questions}
      onComplete={onComplete}
      storageKey={"userDetails"}
    ></SetupLayout>
  );
}
