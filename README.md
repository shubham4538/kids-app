# Before Pushing changes-- follow this rule

# 1. Stash your current changes (including new/untracked files)
git stash push -u -m "your mesg about changes that u have done"

# 2. Switch to the main branch
git checkout master

# 3. Get the latest code
git pull origin master

# 4. Create and switch to your new work branch
git checkout -b new-branch-name-anything-work-related-not-shubham-beta

# 5. Bring your stashed changes into this new branch
git stash pop

# 6. FIX CONFLICTS HERE (if any occur between your stash and the new master code)
# Open your editor, resolve them, and save.

# 7. Stage your files for the commit
git add .

# 8. Commit your changes
git commit -m "commit-msg-about changes"

# 9. Push the new branch to the remote repository
git push -u origin new-branch-name-anything-work-related-not-shubham-beta

















# Lumio — Kids Learning App

A gamified learning app for children, built with **Expo (SDK 57) + React Native**, **Supabase** (auth, database, storage) and **TanStack Query**. Android is the primary target.

- Phone number + SMS OTP login (email is optional)
- Intro slides → signup/login → OTP → setup (gender, age, preferences, placement quiz) → home
- Profile: edit name, grade, age, gender, email, avatar (preset faces or photo upload); change phone with OTP; log out

---

> **Setting up on Ubuntu?** Follow [docs/ubuntu-setup.md](docs/ubuntu-setup.md); it covers installing Node, JDK, the Android SDK and USB access from scratch. The steps below are written for Windows.
>
> **Publishing to Google Play?** See [docs/play-store-publishing.md](docs/play-store-publishing.md) for the kids-app (Families) requirements, Data safety answers and release steps.

> **Notifications / reminders?** See [docs/notifications.md](docs/notifications.md): how to call the central `notifications` service, the built-in reminders, and where to change times and messages.

> **Subscriptions / plans / payments?** See [docs/subscriptions.md](docs/subscriptions.md): how plans, limits and usage work, how to change a price or add a limited feature, Razorpay setup and the Google Play rules.

> **Gem shop?** See [docs/shop.md](docs/shop.md): items and prices from one config file, what each effect does, and how to add more.

> **Account deletion (Google Play)?** See [docs/account-deletion.md](docs/account-deletion.md): the in-app and web deletion, and what it removes.

## 1. Prerequisites

| Tool | Version used | Notes |
|---|---|---|
| Node.js | 24.x (npm 11) | |
| JDK | 17 | Required by Gradle for Android builds |
| Android SDK | platform 36, build-tools 36 | Gradle installs missing parts on the first build |
| An Android phone | | USB debugging enabled, or an emulator |

Set the SDK location (Windows example, adjust to your path):

```powershell
setx ANDROID_HOME "C:\Android\Sdk"
setx PATH "%PATH%;C:\Android\Sdk\platform-tools"
```

Open a new terminal afterwards and check `adb version` works.

---

## 2. Install

```bash
git clone git@github.com:shubham4538/kids-learning-app.git
cd kids-learning-app
npm install
```

---

## 3. Environment variables

Copy the example and fill in your Supabase project values (Project Settings → API):

```bash
cp .env.example .env.local
```

```env
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...
```

`.env.local` is git-ignored. Only the **publishable** key goes here — never the service-role key or DB password. Restart Metro with `--clear` after changing it.

---

## 4. Supabase setup (one time per project)

### 4.1 Enable phone login

Dashboard → **Authentication → Sign In / Providers → Phone**:

1. Turn on **Enable Phone provider**.
2. Choose an SMS provider (Twilio, Vonage, MessageBird, Textlocal) and enter its credentials. For development only, the fields can hold placeholders.
3. Under **Test Phone Numbers and OTPs**, add test numbers so no real SMS is sent, e.g.:
   ```
   919026767618=123456,919999999999=123456
   ```
   (country code + number, no `+`). Changing phone in the app needs a second test number.

### 4.2 Run the database migrations

Migrations live in `supabase/migrations/` and run in filename order:

| File | What it does |
|---|---|
| `20261030000000_profiles.sql` | `profiles` table, row-level security, auto-create profile on signup |
| `20261030000001_onboarding.sql` | gender, age, interests, placement score, onboarded |
| `20261030000002_profile_edit.sql` | grade, avatar, phone sync trigger, `avatars` storage bucket + policies |
| `20261030000003_profile_column_grants.sql` | clients can only update allowed columns (not `phone`) |
| `20261031000000_user_isolation.sql` | per-user `settings` column, makes `avatars` bucket private |
| `20261031000001_avatar_upload_limits.sql` | `avatars` accepts only JPEG/PNG/WebP up to 2 MB |
| `20261031000002_learning_content.sql` | grades, subjects, grade_subjects, chapters, levels (read-only content); per-user `user_wallets` and `user_level_progress` (own rows only) |
| `20261031000004_profile_grade_reference.sql` | `profiles.grade` text → `grade_id` reference |
| `20261031000005_assessment.sql` | assessment questions/options/ratings, `user_assessment_answers` (every answer), `submit_assessment()` scoring; correct options hidden from the app |
| `20261031000006_submit_assessment_no_temp_table.sql` | `submit_assessment()` without a temp table (safe to call twice in a transaction) |
| `20261031000007_lessons.sql` | question bank (13 types, answers in per-type tables), badges, lesson attempts and answers; per-lesson lives replace wallet hearts |
| `20261031000008_lesson_functions.sql` | `start_lesson`, `check_answer`, `finish_lesson`: server-side checking, stars, gems/XP, streak, badges, review |
| `20261031000009_lesson_function_hardening.sql` | matching/drag & drop reject duplicated answers; finishes serialised per user (no double rewards) |

**Get the connection string:** Dashboard → **Connect** → **Session pooler**. Don't use the direct `db.<ref>.supabase.co` host; it is IPv6-only and often unreachable. URL-encode special characters in the password (`@` → `%40`, `#` → `%23`).

Put it in a shell variable so the commands below stay short (don't commit it):

```bash
# bash / Git Bash
export DB_URL="postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres"
```

```powershell
# PowerShell
$env:DB_URL = "postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres"
```

**Apply migrations:**

```bash
# 1. see which migrations are already applied on the database
npx supabase migration list --db-url "$DB_URL"

# 2. preview what would run (changes nothing)
npx supabase db push --dry-run --db-url "$DB_URL"

# 3. apply all pending migrations
npx supabase db push --db-url "$DB_URL"
```

In PowerShell use `$env:DB_URL` instead of `"$DB_URL"`. `db push` only runs migrations that haven't been applied yet, so it is safe to run again.

**Add a new migration:**

```bash
npx supabase migration new add_something   # creates supabase/migrations/<timestamp>_add_something.sql
# write the SQL in that file, then:
npx supabase db push --dry-run --db-url "$DB_URL"
npx supabase db push --db-url "$DB_URL"
```

Never edit a migration that has already been applied; add a new one instead.

**Without the CLI:** paste each file, in filename order, into the dashboard **SQL Editor** and run it.

### 4.3 Seed the learning content

Content (grades, subjects, chapters, levels) is seed data, kept separate from the schema in `supabase/seeds/`. Files run in filename order (configured in `supabase/config.toml`):

| File | Content |
|---|---|
| `00_grades.sql` | Pre-Primary + Class 1–10, with age ranges |
| `02_game_rules.sql` | lesson length, hearts, hint cost, star cut-offs, gems per new star (from `config/game-rules.js`) |
| `01_subjects.sql` | subjects, icons and colour keys |
| `10_math.sql` | Maths: grades + chapters |
| `11_english.sql` | English: grades + chapters |
| `12_evs.sql` | EVS (Class 1–5): grades + chapters |
| `13_science.sql` | Science (Class 6–10): grades + chapters |
| `14_gk.sql` | General Knowledge: grades + chapters |
| `20_assessment.sql` | onboarding questions, placement quiz per age band (with correct answers), rating bands |
| `30_badges.sql` | the 10 badges and what earns them |
| `35_questions_demo.sql` | demo GK chapter "Try Every Question Type" (2 of each type, every class) — **remove before release** |
| `31_questions_authored.sql` | hand-written questions covering all 13 question types |
| `32_questions_math.sql` / `33_questions_english.sql` / `34_questions_general.sql` | generated questions, 10 per chapter (EVS/Science/GK as true/false facts) |
| `90_levels.sql` | levels for every chapter, sized by `config/game-rules.js` (runs last) |

```bash
# after migrations, load / refresh the content (preview first)
npx supabase db push --include-seed --dry-run --db-url "$DB_URL"
npx supabase db push --include-seed --db-url "$DB_URL"
```

### Game rules (one file)

All game rules live in `config/game-rules.js`: questions per level, hearts, hint cost, star cut-offs (40/70/90 %), level rewards, gems per new star, levels per chapter and the streak time zone. The database functions read them from the `game_rules` table, so no app rebuild is needed. After editing:

```bash
node scripts/generate-question-seeds.js          # rewrites 02_game_rules.sql, 90_levels.sql, 35_questions_demo.sql
npx supabase db push --include-seed --db-url "$DB_URL"
# db push runs NEW seed files but only records the hash of CHANGED ones,
# so re-run the changed files yourself (or paste them into the Supabase SQL editor):
psql "$DB_URL" -f supabase/seeds/02_game_rules.sql -f supabase/seeds/90_levels.sql -f supabase/seeds/35_questions_demo.sql
```

Levels pick the questions a child has answered least often first, so short levels work through a whole chapter before repeating.

The `3x_` question files are generated: edit `scripts/generate-question-seeds.js` and run `node scripts/generate-question-seeds.js` (output is deterministic). Every seed uses `on conflict do nothing`, so re-running only adds what is missing. To add a subject, create the next numbered file (e.g. `15_hindi.sql`) following `10_math.sql`, add the subject to `01_subjects.sql`, and add its colour pair to `subjectColors` in `src/theme/tokens.ts`. To add chapters, append titles to the subject's file (new `sort_order` values) and re-run the command above; `90_levels.sql` creates their levels.

---

## 5. Build and install the app on a phone

This project uses a **development build** (`expo-dev-client`), not Expo Go.

### 5.1 Connect the phone

1. Phone: Settings → About phone → tap **Build number** 7 times.
2. Settings → Developer options → enable **USB debugging** (optionally **Stay awake**).
3. Plug in with USB, set USB mode to **File transfer**, tap **Allow** on the debugging prompt.
4. Check it is listed:
   ```bash
   adb devices -l
   ```

### 5.2 Build + install

```bash
npx expo run:android --device "<model name>"
```

`--device` takes the **model name** shown by `adb devices -l` (e.g. `RMX3868`), not the serial. Without `--device` you get a picker.

- The first build takes 10–25 minutes (Gradle, NDK, CMake downloads). Later builds take 1–3 minutes.
- Rebuild only when native dependencies or `app.json` plugins change (e.g. after `npx expo install <native-package>`). JS/TS changes do not need a rebuild.
- `android/` is generated by prebuild and git-ignored.

---

## 6. Run the app (daily workflow)

```bash
# 1. start Metro (use --clear after changing .env.local)
npx expo start --dev-client

# 2. (USB) forward the Metro port to the phone
adb reverse tcp:8081 tcp:8081
```

Then open the installed **kids-learning-app** on the phone, or press `a` in the Metro terminal.

Useful keys in the Metro terminal: `r` reload, `j` debugger, `m` dev menu, `a` open on Android.

**Port 8081 busy** (e.g. Docker uses it)? Use another port and forward the same one:

```bash
npx expo start --dev-client --port 8082
adb reverse tcp:8082 tcp:8082
adb shell am start -a android.intent.action.VIEW -d "exp+kids-learning-app://expo-development-client/?url=http%3A%2F%2Flocalhost%3A8082"
```

**Wi-Fi instead of USB:** phone and computer on the same network, run `npx expo start --dev-client`, then scan the QR code from the dev-client app.

---

## 7. Other commands

```bash
npx tsc --noEmit                 # type-check
npm run lint                     # lint
npx expo install <package>       # add a package at the SDK-compatible version

# shareable APK via EAS (cloud build, needs `npx eas login`)
npx eas build -p android --profile preview

# local release APK
npx expo run:android --variant release
```

---

## 8. Sound, voice and vibration

All feedback goes through one reusable module, `src/lib/feedback.ts`. Call it from anywhere; it respects the user's Settings and never throws.

```ts
import { feedback } from "@/lib/feedback";

feedback.tap();               // button press (already wired into ButtonLong*, tabs)
feedback.select();            // picking an option (already wired into OptionButton*)
feedback.correct();           // right answer: chime + vibration + random "Great job!"
feedback.wrong();             // wrong answer: buzz + vibration + "Oh no! Try again!"
feedback.correct("Yes! 7 × 8 is 56!");  // custom spoken line
feedback.coin(); feedback.star(); feedback.badge(); feedback.levelUp();
feedback.error();             // non-learning errors (network, bad OTP): no voice

// building blocks
feedback.play("whoosh");      // any sound: tap pop whoosh correct wrong star coin levelUp badge error
feedback.speak("Hello!");     // any spoken line
feedback.haptic("success");   // light | medium | success | warning | error
feedback.stopSpeaking();
```

- **Defaults:** everything is **off** until the user turns it on in Profile → Settings. Change `DEFAULT_FEEDBACK_SETTINGS` in `src/constants/feedback.ts` to ship with it on.
- **Voice lines:** edit `VOICE_LINES` in the same file.
- **Sound files:** `assets/sounds/*.wav` are generated from the Lumo prototype's recipes. To tweak or add a sound, edit `scripts/generate-sounds.js`, run `node scripts/generate-sounds.js`, and add the file to `SOUNDS` in `src/lib/feedback.ts`.
- **Built-in behaviour:** respects the phone's silent mode, mixes with music instead of stopping it, drops rapid duplicate taps, stops speech when voice is turned off or the app goes to the background, and fails silently if a sound or text-to-speech engine is unavailable.

---

## 9. Project structure

```
src/
  app/                      expo-router routes (screens only: no data access, no raw styles)
    _layout.tsx             providers + auth/setup/app route guards
    (auth)/                 intro slides, login, signup, otp
    (setup)/                onboarding questions + placement quiz
    (app)/(tabs)/           home, rewards, leaderboard, shop, profile
    (app)/subject/[id].tsx  chapters of a subject
    (app)/chapter/[id].tsx  level path of a chapter
    (app)/…                 edit-profile, change-phone, settings
  components/               shared UI (home cards, buttons, headers, state views)
  services/                 the ONLY place that talks to Supabase
    auth.service.ts         OTP, phone change, session
    profile.service.ts      profile, avatar upload/signed URLs, settings
    content.service.ts      grades, subjects, chapters, levels
    progress.service.ts     wallet, level progress
  hooks/                    TanStack Query hooks wrapping the services
  lib/learning.ts           pure learning logic (progress %, next level, grade)
  lib/feedback.ts           reusable sound / voice / vibration API
  lib/supabase.ts           Supabase client (AsyncStorage session)
  theme/tokens.ts           ALL design tokens: colours, fonts, sizes, spacing, radii
  context/auth-context.tsx  session state + logout
  constants/                feedback defaults, legacy colour names (read from tokens)
  data/                     setup questions, placement quiz
supabase/migrations/        schema, RLS policies and seed data
```

**Layering rule:** screens → hooks → services → Supabase. Screens never import the Supabase client, and styles only use values from `src/theme/tokens.ts`.

---

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| `Could not find device with name` | Pass the model name from `adb devices -l`, not the serial |
| Gradle download `timeout (10000ms)` | Retry, or download the zip shown in the error into `~/.gradle/wrapper/dists/<version>/<hash>/` |
| `Port 8081 is being used` | Use `--port 8082` and `adb reverse tcp:8082 tcp:8082` |
| App shows old code after edits | Press `r` in Metro, or force-close and reopen the app |
| Env changes not picked up | `npx expo start --dev-client --clear` |
| `db push` "hostname resolving error" | Use the Session pooler URL, not `db.<ref>.supabase.co` |
| OTP never arrives | Use a test number from step 4.1, or configure a real SMS provider |
| Phone screen black in screenshots | Phone is locked/asleep — unlock it, enable **Stay awake** |
