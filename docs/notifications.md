# Notifications guide

Lumio's notifications go through one service, `src/lib/notifications.ts`. Import it anywhere:

```ts
import { notifications } from "@/lib/notifications";
```

Everything is a **local** notification: the phone schedules it itself, with no server or Firebase needed. Remote push from a server is optional (see the last section).

## Files

| File | What's in it |
|---|---|
| `src/constants/notifications.ts` | **Edit this** to change channels, quiet hours, reminder times, the inactivity days, messages and the screens opened on tap |
| `src/lib/notifications.ts` | The service: basics, built-in reminders and lifecycle |
| `src/constants/feedback.ts` | Per-child settings `notifications` (on/off, **off by default**) and `reminderHour` |
| `src/app/(app)/settings.tsx` | Settings → Reminders: switch, time chips, test button |
| `src/services/notification.service.ts` + migration `…13_push_tokens.sql` | Optional remote-push token storage |
| `app.json` → `expo-notifications` plugin | Notification colour / default channel (needs a rebuild to change) |

## Call it from your code

```ts
// Show now
notifications.show({ title: "Well done!", body: "You finished Maths", url: "/rewards" });

// After a timer (seconds). Same id = replaces the earlier one.
notifications.schedule({ id: "break", title: "Break time 🧃", body: "Stretch for a minute!", inSeconds: 20 * 60 });

// At a moment
notifications.schedule({ id: "quiz-day", title: "Quiz today!", body: "...", at: new Date(2026, 10, 5, 17, 0) });

// Every day at a time
notifications.schedule({ id: "evening", title: "...", body: "...", daily: { hour: 18, minute: 30 } });

notifications.cancel("break");
notifications.cancelAll();
await notifications.list(); // everything that is scheduled
```

Options for `show` and `schedule`:

| Option | Meaning |
|---|---|
| `title`, `body` | The text shown |
| `channel` | `"reminders"`, `"rewards"` or `"general"` (default). The child can mute each channel in Android settings |
| `url` | The screen to open on tap, e.g. `"/rewards"` or `"/chapter/<id>"` |
| `data` | Any extra values to carry with the notification |
| `id` (schedule) | A fixed name, so scheduling again replaces it instead of adding a second one |

Rules applied for you:
- Nothing is shown without the system permission; the calls just return `null`.
- **Quiet hours:** anything scheduled between `QUIET_START_HOUR` and `QUIET_END_HOUR` (9 PM–8 AM) moves to the morning.
- Times already in the past are skipped.
- Android may deliver a scheduled notification **up to an hour late** to save battery. That is fine for reminders. Exact timing would need the `SCHEDULE_EXACT_ALARM` permission, which Play reviews strictly, so we don't ask for it.

## Built-in reminders

These only run when the child has switched **Settings → Learning reminders** on.

| Reminder | When | Where it's triggered |
|---|---|---|
| Daily practice | Every day at the chosen hour (`reminderHour`, 4–7 PM) | Settings change / sign in |
| "We miss you" | `INACTIVITY_DAYS` (2, 4, 7) days after the app was last used, at `INACTIVITY_HOUR` | Every time the app comes to the front (`recordActivity`), which pushes them back again |
| Streak saver | Tomorrow at `STREAK_REMINDER_HOUR` after a lesson, if the child has a streak | `notifications.lessonFinished(streakDays)` in the lesson screen |

To **add your own reminder**: add its id to `IDS`, its lines to `MESSAGES`, then call `schedule` from where it should start, as `lessonFinished` does. Check `remindersOn()` first if it should respect the switch.

To **change a time or text**: edit `src/constants/notifications.ts`; no rebuild is needed.

## Per child, no cross-account data

`AuthProvider` calls `notifications.setUser(userId)`. On sign out or an account switch, all scheduled notifications are cleared and rebuilt from the new child's settings. Turning reminders off cancels everything that was scheduled.

## Testing

1. Settings → turn on **Learning reminders**, and allow the permission prompt.
2. Tap **Send a test notification** to see one straight away.
3. To check a timer quickly, from any screen in dev: `notifications.schedule({ id: "t", title: "Hi", body: "Test", inSeconds: 10 })`.

A notification won't show during quiet hours. Use `show()` or test in the daytime.

## Rebuild needed when

- you install or upgrade `expo-notifications`
- you change the `expo-notifications` plugin in `app.json` (icon, colour)

```bash
npx expo run:android --device "<model name>"
```

Changes to messages, times or code only need a Metro reload.

## Remote push from a server (optional, later)

1. Create a Firebase project, add the Android app (`com.shubham4538.kidslearningapp`), download `google-services.json` to the project root, and set `"android": { "googleServicesFile": "./google-services.json" }` in `app.json`. Upload the FCM key to EAS (`npx eas credentials`). Then rebuild.
2. After the child turns reminders on, call `notifications.registerPushToken()`. It saves the device's Expo token through the `register_push_token` database function into `push_tokens`.
3. From a server (for example a Supabase Edge Function), read tokens from `push_tokens` and POST to `https://exp.host/--/api/v2/push/send` with `{ to, title, body, data: { url } }`.

Without Firebase, `registerPushToken()` returns `null` and everything local still works.

## Play Store (kids app)

- Reminders are **off by default** and switched on by the child or parent, with the system permission prompt (Android 13+).
- No notifications at night (quiet hours), no ads, and no marketing pushes to children.
- Declare notifications in the Data safety form only if you start storing push tokens (they are device identifiers). See `docs/play-store-publishing.md`.
