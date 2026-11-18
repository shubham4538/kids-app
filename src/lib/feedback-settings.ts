import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import {
  DEFAULT_FEEDBACK_SETTINGS,
  FeedbackSettings,
} from "@/constants/feedback";
import { fetchSettings, saveSettings } from "@/services/profile.service";

// Settings belong to the account: saved in profiles.settings and cached per
// user on the device so they apply instantly on the next launch. Signed out
// (or before they load) the defaults apply, so one child's choices never
// leak into another account on a shared phone.
const localKey = (userId: string) => `lumio.feedback-settings.${userId}`;

let userId: string | null = null;
let current: FeedbackSettings = DEFAULT_FEEDBACK_SETTINGS;
// Set when the user changes something before the account copy has loaded,
// so a slow network response can't overwrite their fresh choice
let editedSinceLoad = false;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

const apply = (saved: Partial<FeedbackSettings> | null | undefined) => {
  current = { ...DEFAULT_FEEDBACK_SETTINGS, ...saved };
  emit();
};

// Called by AuthProvider whenever the signed-in user changes
export function setFeedbackUser(id: string | null) {
  if (id === userId) return;
  userId = id;
  editedSinceLoad = false;
  apply(null);
  if (!id) return;

  AsyncStorage.getItem(localKey(id))
    .then((raw) => {
      if (userId === id && raw && !editedSinceLoad) apply(JSON.parse(raw));
    })
    .catch(() => {});

  fetchSettings(id)
    .then((settings) => {
      const saved = settings.feedback as Partial<FeedbackSettings> | undefined;
      if (userId !== id || !saved || editedSinceLoad) return;
      apply(saved);
      AsyncStorage.setItem(localKey(id), JSON.stringify(current)).catch(() => {});
    })
    .catch(() => {});
}

export function getFeedbackSettings() {
  return current;
}

export function updateFeedbackSettings(changes: Partial<FeedbackSettings>) {
  current = { ...current, ...changes };
  editedSinceLoad = true;
  emit();

  const id = userId;
  if (!id) return;
  AsyncStorage.setItem(localKey(id), JSON.stringify(current)).catch(() => {});
  // `settings` only holds feedback today; merge here if more keys are added
  saveSettings(id, { feedback: current }).catch(() => {});
}

export function subscribeFeedbackSettings(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useFeedbackSettings() {
  return useSyncExternalStore(subscribeFeedbackSettings, getFeedbackSettings);
}
