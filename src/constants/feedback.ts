import { DEFAULT_REMINDER_HOUR } from "@/constants/notifications";

export type FeedbackVolume = "low" | "medium" | "high";

export type FeedbackSettings = {
  sound: boolean; // UI sound effects (taps, correct/wrong chimes, rewards)
  voice: boolean; // spoken encouragement ("Oh no! Try again!")
  haptics: boolean; // vibration
  volume: FeedbackVolume;
  notifications: boolean; // learning reminders (see src/constants/notifications.ts)
  reminderHour: number; // hour of the daily reminder, 24h clock
};

// Used until the user changes something in Settings.
// Flip these to `true` to ship with sound / reminders on by default.
export const DEFAULT_FEEDBACK_SETTINGS: FeedbackSettings = {
  sound: false,
  voice: false,
  haptics: false,
  volume: "medium",
  notifications: false,
  reminderHour: DEFAULT_REMINDER_HOUR,
};

export const VOLUME_LEVELS: Record<FeedbackVolume, number> = {
  low: 0.35,
  medium: 0.7,
  high: 1,
};

// A random line is picked each time so the voice doesn't feel repetitive
export const VOICE_LINES = {
  correct: ["Great job!", "You got it!", "Awesome!", "Well done!", "Super!"],
  wrong: [
    "Oh no! That's not right. Try again!",
    "Oops! Not quite. Give it another try!",
    "Almost! Try again!",
  ],
  levelUp: ["Level up! You're amazing!", "Woohoo! New level unlocked!"],
  setupDone: ["You're all set! Let's start learning!"],
};
