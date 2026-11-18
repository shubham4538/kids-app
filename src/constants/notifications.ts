// Everything about notifications that you might want to change lives here:
// channels, times, quiet hours and the messages. See docs/notifications.md.

// Android channels. Users can mute each one separately in system settings.
// Changing a channel's importance after release needs a NEW channel id.
export const CHANNELS = {
  reminders: { id: "reminders", name: "Learning reminders", description: "Daily practice and streak reminders" },
  rewards: { id: "rewards", name: "Rewards", description: "Quests, chests and badges" },
  general: { id: "general", name: "General", description: "Other updates from Lumio" },
} as const;

export type ChannelKey = keyof typeof CHANNELS;

// No notification is ever shown between these hours (24h clock, device
// time). Anything that would land inside is moved to QUIET_END.
export const QUIET_START_HOUR = 21;
export const QUIET_END_HOUR = 8;

// Default time of the daily practice reminder (the child can change it)
export const DEFAULT_REMINDER_HOUR = 17;
export const REMINDER_HOUR_CHOICES = [16, 17, 18, 19];

// "We miss you" reminders, N days after the app was last used. Every time
// the app opens they are pushed back, so an active child never sees them.
export const INACTIVITY_DAYS = [2, 4, 7];
export const INACTIVITY_HOUR = 16;

// If the child learned today and has a streak, remind them tomorrow evening
// so the streak isn't lost. Cancelled automatically once they learn again.
export const STREAK_REMINDER_HOUR = 19;

// Fixed ids, so scheduling the same reminder again replaces the old one
export const IDS = {
  daily: "daily-reminder",
  streak: "streak-reminder",
  inactivity: (days: number) => `inactivity-${days}d`,
};

// A random line is picked each time so reminders don't feel repetitive.
// `url` is the screen opened when the notification is tapped.
export const MESSAGES = {
  daily: [
    { title: "Time to learn! 📚", body: "Lumo is ready for today's lesson. Just 5 minutes!" },
    { title: "Your brain wants a game 🧠", body: "Play one quick level and earn gems." },
    { title: "Ready, set, learn! 🚀", body: "A new level is waiting for you." },
  ],
  streak: [
    { title: "Keep your streak going 🔥", body: "Finish one lesson today so your streak doesn't reset." },
    { title: "Don't lose your 🔥!", body: "One short lesson keeps your streak alive." },
  ],
  inactivity: [
    { title: "We miss you! 👋", body: "Lumo saved your place. Come back and play a level." },
    { title: "Your chest is waiting 🎁", body: "Finish a quest today and open a reward chest." },
    { title: "Come back and learn! 🌟", body: "Your friends are earning stars. Join them!" },
  ],
  test: { title: "Notifications are on! 🎉", body: "This is how Lumio reminders will look." },
};

export const URLS = {
  home: "/",
  rewards: "/rewards",
};
