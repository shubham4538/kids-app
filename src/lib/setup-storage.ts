// lib/setup-storage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

export async function getSetupData() {
  const [[, d], [, a]] = await AsyncStorage.multiGet([
    "userDetails",
    "setupAnswers",
  ]);
  return {
    details: d ? JSON.parse(d) : {},
    answers: a ? JSON.parse(a) : {},
  };
}

export const clearSetupData = () =>
  AsyncStorage.multiRemove(["userDetails", "setupAnswers"]);
