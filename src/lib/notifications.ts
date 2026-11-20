// services/notifications.ts
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { Platform } from "react-native";

import { CHANNELS, IDS, MESSAGES, URLS } from "@/constants/notifications";
import { settingsService } from "@/services/setting-service";

const REMINDER_HOUR = 17; // 5 pm, change it here
const REMINDER_MINUTE = 0;

let userId: string | null = null;
let started = false;

const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

const hasPermission = async () =>
  (await Notifications.getPermissionsAsync()).granted;

// asks the system once; returns whether notifications may be shown
async function requestPermission() {
  if (await hasPermission()) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

// the one place that decides: cancel the old reminder, then schedule a new one if it should exist
async function syncAll() {
  await Notifications.cancelScheduledNotificationAsync(IDS.daily).catch(
    () => {},
  );

  const wanted = !!userId && settingsService.get("notificationsEnabled");
  const allowed = await hasPermission();

  // permission was switched off in the phone settings: the stored setting follows it
  if (wanted && !allowed) {
    await settingsService.set("notificationsEnabled", false);
    return;
  }
  if (!wanted) return;

  await Notifications.scheduleNotificationAsync({
    identifier: IDS.daily,
    content: { ...pick(MESSAGES.daily), data: { url: URLS.home } },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: REMINDER_HOUR,
      minute: REMINDER_MINUTE,
      channelId: CHANNELS.reminders.id,
    },
  });
}

// call once at app start (root layout)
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
    for (const c of Object.values(CHANNELS)) {
      Notifications.setNotificationChannelAsync(c.id, {
        name: c.name,
        description: c.description,
        importance: Notifications.AndroidImportance.DEFAULT,
      }).catch(() => {});
    }
  }

  // tapping a notification opens its screen, also when it launched the app
  const open = (r: Notifications.NotificationResponse | null) => {
    const url = r?.notification.request.content.data?.url;
    if (typeof url === "string" && userId) router.push(url as any);
  };
  Notifications.addNotificationResponseReceivedListener(open);
  Notifications.getLastNotificationResponseAsync()
    .then(open)
    .catch(() => {});
}

// called by AuthProvider: signing out clears the reminder, signing in sets it up
function setUser(id: string | null) {
  if (id === userId) return;
  userId = id;
  syncAll();
}

export const notifications = {
  requestPermission,
  hasPermission,
  syncAll,
  start,
  setUser,
  sendTest: async () => {
    if (!(await hasPermission())) return;
    await Notifications.scheduleNotificationAsync({
      content: MESSAGES.test,
      trigger: { channelId: CHANNELS.general.id },
    });
  },
};
