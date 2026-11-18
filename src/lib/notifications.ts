// Central notification service. Import `notifications` anywhere:
//
//   notifications.show({ title, body })                         right now
//   notifications.schedule({ id, title, body, inSeconds: 600 })  after a timer
//   notifications.schedule({ id, title, body, at: date })        at a time
//   notifications.schedule({ id, title, body, daily: { hour, minute } })
//   notifications.cancel(id) / cancelAll() / list()
//
// Built-in reminders (daily practice, streak, "we miss you" after inactivity)
// are kept in sync with the child's settings automatically. Everything is a
// local notification: no server or Firebase is needed. Remote push tokens are
// optional (registerPushToken). Guide: docs/notifications.md
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { AppState, Platform } from "react-native";

import {
  ChannelKey,
  CHANNELS,
  IDS,
  INACTIVITY_DAYS,
  INACTIVITY_HOUR,
  MESSAGES,
  QUIET_END_HOUR,
  QUIET_START_HOUR,
  STREAK_REMINDER_HOUR,
  URLS,
} from "@/constants/notifications";
import { getFeedbackSettings, subscribeFeedbackSettings } from "@/lib/feedback-settings";
import { savePushToken } from "@/services/notification.service";

type Message = { title: string; body: string };

export type NotifyInput = Message & {
  channel?: ChannelKey; // default: general
  url?: string; // screen to open on tap, e.g. "/rewards"
  data?: Record<string, unknown>;
};

export type ScheduleInput = NotifyInput & {
  id: string; // same id = replace the earlier one
  inSeconds?: number; // timer
  at?: Date; // exact moment (moved out of quiet hours)
  daily?: { hour: number; minute?: number }; // every day
};

let userId: string | null = null;
let started = false;

const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

// Kids never get a notification at night: push it to the next morning
function outsideQuietHours(date: Date) {
  const d = new Date(date);
  const h = d.getHours();
  if (h >= QUIET_START_HOUR) d.setDate(d.getDate() + 1);
  if (h >= QUIET_START_HOUR || h < QUIET_END_HOUR) d.setHours(QUIET_END_HOUR, 0, 0, 0);
  return d;
}

// `days` from today at `hour` o'clock
function dayAt(days: number, hour: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
}

const content = (input: NotifyInput): Notifications.NotificationContentInput => ({
  title: input.title,
  body: input.body,
  data: { ...input.data, url: input.url },
});

const channelId = (key: ChannelKey = "general") => CHANNELS[key].id;

// ------------------------------------------------------------- basics

async function hasPermission() {
  return (await Notifications.getPermissionsAsync()).granted;
}

// Asks the system once; returns whether notifications may be shown
async function requestPermission() {
  if (await hasPermission()) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

async function show(input: NotifyInput) {
  if (!(await hasPermission())) return null;
  return Notifications.scheduleNotificationAsync({
    content: content(input),
    trigger: { channelId: channelId(input.channel) },
  });
}

async function schedule(input: ScheduleInput) {
  if (!(await hasPermission())) return null;
  const channel = channelId(input.channel);
  let trigger: Notifications.NotificationTriggerInput;

  if (input.daily) {
    const hour = input.daily.hour;
    const safeHour = hour >= QUIET_START_HOUR || hour < QUIET_END_HOUR ? QUIET_END_HOUR : hour;
    trigger = {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: safeHour,
      minute: safeHour === hour ? (input.daily.minute ?? 0) : 0,
      channelId: channel,
    };
  } else {
    const when = input.at ?? new Date(Date.now() + (input.inSeconds ?? 0) * 1000);
    const safe = outsideQuietHours(when);
    if (safe.getTime() <= Date.now()) return null; // already in the past
    trigger = { type: Notifications.SchedulableTriggerInputTypes.DATE, date: safe, channelId: channel };
  }

  await Notifications.cancelScheduledNotificationAsync(input.id).catch(() => {});
  return Notifications.scheduleNotificationAsync({ identifier: input.id, content: content(input), trigger });
}

const cancel = (id: string) => Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
const cancelAll = () => Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
const list = () => Notifications.getAllScheduledNotificationsAsync();

// ------------------------------------------------------------- built-in reminders

const remindersOn = () => !!userId && getFeedbackSettings().notifications;

// Daily practice reminder at the child's chosen hour
async function syncDailyReminder() {
  if (!remindersOn()) return cancel(IDS.daily);
  await schedule({
    id: IDS.daily,
    ...pick(MESSAGES.daily),
    channel: "reminders",
    url: URLS.home,
    daily: { hour: getFeedbackSettings().reminderHour },
  });
}

// "We miss you" reminders, pushed back every time the app is used
async function recordActivity() {
  for (const days of INACTIVITY_DAYS) {
    if (!remindersOn()) {
      await cancel(IDS.inactivity(days));
      continue;
    }
    await schedule({
      id: IDS.inactivity(days),
      ...pick(MESSAGES.inactivity),
      channel: "reminders",
      url: URLS.home,
      at: dayAt(days, INACTIVITY_HOUR),
    });
  }
}

// Call after a lesson is finished: tomorrow evening's streak reminder
async function lessonFinished(streakDays: number) {
  await recordActivity();
  if (!remindersOn() || streakDays < 1) return cancel(IDS.streak);
  await schedule({
    id: IDS.streak,
    ...pick(MESSAGES.streak),
    channel: "reminders",
    url: URLS.home,
    at: dayAt(1, STREAK_REMINDER_HOUR),
  });
}

async function syncAll() {
  if (!remindersOn()) return cancelAll();
  await syncDailyReminder();
  await recordActivity();
}

// ------------------------------------------------------------- remote push (optional)

// Saves this device's Expo push token for the signed-in child, so a server
// can send pushes later. Needs Firebase (google-services.json) on Android;
// without it this quietly returns null.
async function registerPushToken() {
  if (!userId || !(await hasPermission())) return null;
  try {
    const { data } = await Notifications.getExpoPushTokenAsync();
    await savePushToken(data, Platform.OS);
    return data;
  } catch {
    return null;
  }
}

// ------------------------------------------------------------- lifecycle

// Call once at app start (root layout)
function start() {
  if (started) return;
  started = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });

  if (Platform.OS === "android") {
    for (const channel of Object.values(CHANNELS)) {
      Notifications.setNotificationChannelAsync(channel.id, {
        name: channel.name,
        description: channel.description,
        importance: Notifications.AndroidImportance.DEFAULT,
      }).catch(() => {});
    }
  }

  // Tapping a notification opens its screen (also when it launched the app)
  const open = (response: Notifications.NotificationResponse | null) => {
    const url = response?.notification.request.content.data?.url;
    if (typeof url === "string" && userId) router.push(url as any);
  };
  Notifications.addNotificationResponseReceivedListener(open);
  Notifications.getLastNotificationResponseAsync().then(open).catch(() => {});

  AppState.addEventListener("change", (state) => {
    if (state === "active" && remindersOn()) recordActivity();
  });
  subscribeFeedbackSettings(() => {
    syncAll();
  });
}

// Called by AuthProvider. Reminders belong to one child: switching or
// signing out clears them, then the new child's settings decide.
function setUser(id: string | null) {
  if (id === userId) return;
  userId = id;
  cancelAll().then(() => (id ? syncAll() : undefined));
}

export const notifications = {
  // basics
  requestPermission,
  hasPermission,
  show,
  schedule,
  cancel,
  cancelAll,
  list,
  // built-in reminders
  recordActivity,
  lessonFinished,
  syncAll,
  // remote push
  registerPushToken,
  // lifecycle
  start,
  setUser,
  // test button in Settings
  sendTest: () => show({ ...MESSAGES.test, channel: "general" }),
};
