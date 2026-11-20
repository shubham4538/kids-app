export const SETTINGS_STORAGE_KEY = "@app_settings";

export type ThemeType = "light" | "dark" | "system";

export interface AppSettings {
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  speechEnabled: boolean;
  vibrationEnabled: boolean;
  notificationsEnabled: boolean;
  theme: ThemeType;
}

export const DEFAULT_SETTINGS: AppSettings = {
  hapticsEnabled: true,
  soundEnabled: true,
  speechEnabled: true,
  vibrationEnabled: true,
  notificationsEnabled: true,
  theme: "system",
};
