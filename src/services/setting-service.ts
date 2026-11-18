import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  AppSettings,
  DEFAULT_SETTINGS,
  SETTINGS_STORAGE_KEY,
} from "@/constants/settings";

let currentSettings: AppSettings = { ...DEFAULT_SETTINGS };
let isInitialized = false;

// Initial load from storage
const initializeSettings = async () => {
  if (isInitialized) return;
  try {
    const savedData = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    if (savedData !== null) {
      currentSettings = { ...DEFAULT_SETTINGS, ...JSON.parse(savedData) };
    }
  } catch (error) {
    console.warn("Failed to load settings from storage", error);
  } finally {
    isInitialized = true;
  }
};

// Kick off loading immediately when module imports
initializeSettings();

export const settingsService = {
  // Get all settings object
  getAll: (): AppSettings => currentSettings,

  // Get a specific setting value (e.g., settingsService.get('soundEnabled'))
  get: <K extends keyof AppSettings>(key: K): AppSettings[K] => {
    return currentSettings[key];
  },

  // Update a specific setting value and save to storage
  set: async <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K],
  ): Promise<void> => {
    currentSettings = {
      ...currentSettings,
      [key]: value,
    };

    try {
      await AsyncStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(currentSettings),
      );
    } catch (error) {
      console.warn("Failed to save setting to storage", error);
    }
  },
};
