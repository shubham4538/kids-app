// lib/setup-storage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

export const ADD_KID_DETAILS_KEY = "addKidDetails";
export const ADD_KID_ANSWERS_KEY = "addKidAnswers";

export async function getSetupData(
  detailsKey = "userDetails",
  answersKey = "setupAnswers",
) {
  const [[, d], [, a]] = await AsyncStorage.multiGet([detailsKey, answersKey]);
  return {
    details: d ? JSON.parse(d) : {},
    answers: a ? JSON.parse(a) : {},
  };
}

export const clearSetupData = (
  detailsKey = "userDetails",
  answersKey = "setupAnswers",
) => AsyncStorage.multiRemove([detailsKey, answersKey]);
