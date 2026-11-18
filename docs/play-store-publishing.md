# Publishing Lumio on Google Play (kids app)

Lumio is for children (ages 3–16), so on Google Play it is a **child-directed app**: the [Families policies](https://support.google.com/googleplay/android-developer/answer/17122218) apply on top of the normal Developer Program Policies. This guide lists every requirement that applies to this app, where the app stands today, and the exact steps to publish.

> Last researched: 31 October 2026. Google changes these rules often. Before submitting, re-check the linked Play Console Help pages.

---

## 1. Status at a glance

| Requirement | Status | Section |
|---|---|---|
| Target API level 36 (Android 16) | ✅ targetSdk 36 | [§10](#10-technical-requirements) |
| Only permissions a kids app needs | ✅ INTERNET, MODIFY_AUDIO_SETTINGS, VIBRATE | [§6](#6-permissions) |
| No advertising ID, location or device identifiers | ✅ AD_ID and location blocked, no ads SDK | [§4](#4-families-policy-requirements) |
| No ads / ads only from certified SDKs | ✅ no ads | [§9](#9-ads-and-in-app-purchases) |
| Child-appropriate content | ✅ learning content only | [§4](#4-families-policy-requirements) |
| Data stored per user, others can't read it | ✅ row-level security | [§7](#7-data-safety-form) |
| **Privacy policy URL** (public, kid-specific) | ❌ to write and host | [§8](#8-privacy-policy) |
| **In-app account deletion** | ✅ built (Profile → Parent area) | [§5](#5-account-deletion-required) |
| **Web page to request deletion** | ✅ built (`web/delete-account`), needs hosting | [§5](#5-account-deletion-required) |
| **Parental consent / parent gate** | ❌ to build | [§3](#3-children-s-privacy-laws) |
| Data safety form | ⏳ fill in Play Console (answers in §7) | [§7](#7-data-safety-form) |
| Target audience & content declarations | ⏳ fill in Play Console | [§11](#11-play-console-app-content-forms) |
| Reviewer test login (OTP) | ⏳ give reviewers the test number | [§11](#11-play-console-app-content-forms) |
| Real SMS provider (Twilio etc.) | ❌ placeholders today | [§12](#12-before-you-submit-checklist) |
| Store listing assets | ⏳ to create | [§13](#13-store-listing) |
| App name / icon / splash | ⏳ still "kids-learning-app" + template icon | [§13](#13-store-listing) |

**Blocking for release:** privacy policy, parental consent, a real SMS provider, and hosting the account-deletion page.

---

## 2. Developer account

1. Create a Google Play developer account at <https://play.google.com/console> (one-time US$25 fee) and complete identity verification.
2. **Organisation account (recommended for a company):** needs a D-U-N-S number, and is exempt from the closed-testing rule below.
3. **Personal account created after 13 Nov 2023:** before you can publish to production you must run a **closed test with opted-in testers for 14 consecutive days**, then apply for production access. Google's help page says [20 testers](https://support.google.com/googleplay/android-developer/answer/14151465). Several guides say [12 testers](https://www.rapidnative.com/deploy/google-play-12-tester-requirement) since Dec 2024. Check the number shown in your Play Console.
4. Use a support email and a website you control. Both appear on the store listing.

---

## 3. Children's privacy laws

The app collects a child's phone number, name, age, gender, optional email and optional photo, so these laws apply:

| Law | Where | What it means for Lumio |
|---|---|---|
| **DPDP Act 2023 + DPDP Rules 2025** | India | Anyone **under 18** is a child. **Verifiable parental consent** is required before processing their data, the parent must be verified as an adult, and there's no tracking, behavioural monitoring or targeted ads. The children's provisions [phase in around May 2027](https://xident.io/blog/india-dpdp-age-verification-verifiable-parental-consent-childrens-data-2026/). Build for it now, and confirm the date against the official MeitY notification. |
| **COPPA** | USA (if offered there) | Under 13: verifiable parental consent before collecting personal information, a clear privacy notice, and parents can review and delete data. Google Play [requires COPPA compliance](https://support.google.com/googleplay/android-developer/answer/17122218) for apps targeting children. |
| **GDPR / GDPR-K** | EU/UK (if offered there) | Parental consent under 13–16 (depends on the country), data minimisation, and the right to erasure. |

**Simplest safe launch:** offer the app only in India at first (Play Console → Countries), then expand once the consent flow is done.

### What to build: parent-first sign-up

1. **The account belongs to the parent.** The sign-up phone number is the parent's (it already gets the OTP).
2. **Consent screen before any child data is saved:** "I am the parent or legal guardian, I am 18 or older, and I agree to the Privacy Policy and Terms." Store the consent (timestamp, policy version) in the database.
3. **Parent gate** (a grown-up check, like a multiplication sum or holding a button) in front of Settings, Edit profile, Change phone, Delete account, external links and any future purchase. Google's Families policy calls this an "adult action".
4. **Age gate:** don't ask the child to lie about their age. The onboarding age question is fine because it is used for content, not for gating.

---

## 4. Families policy requirements

From [Google Play Families Policies](https://support.google.com/googleplay/android-developer/answer/17122218):

| Rule | Lumio |
|---|---|
| Content accessible to children must be appropriate for children | ✅ learning content only |
| Don't transmit the **Android advertising ID (AAID)**, and don't request `AD_ID` on API 33+ | ✅ `AD_ID` blocked in `app.json` |
| Don't transmit SIM serial, build serial, BSSID, MAC, SSID, IMEI, IMSI | ✅ none collected |
| Don't read the device phone number via `TelephonyManager` | ✅ phone is typed by the user |
| No location permission or precise location | ✅ location blocked |
| Use only APIs/SDKs approved for child-directed services | ✅ Supabase (backend processor), Expo modules. Any SDK added later must be checked |
| Disclose all personal and sensitive data collected, including via SDKs | ⏳ Data safety form, §7 |
| Ads: only **Families Self-Certified Ads SDKs**, no interest-based ads or remarketing | ✅ no ads |
| No anonymous chat or chat with strangers; social features need adult action and safety reminders | ✅ no chat. The leaderboard shows first names only, so keep it that way |
| Clearly separate virtual currency (gems) from real money | ✅ gems are not purchasable today (§9) |
| Accurate Play Console answers; tell existing users when the audience, ads or purchases change | ⏳ |
| Comply with COPPA, GDPR and local law | ⏳ §3 |

**Optional:** after approval, opt in to **Teacher Approved** to be featured in the Kids tab.

---

## 5. Account deletion (required)

Any app that lets users create an account must offer [both](https://support.google.com/googleplay/android-developer/community-guide/246344978/about-the-data-safety-form-and-account-deletion?hl=en):

1. **In-app:** an easy-to-find "Delete account" option (Profile → Parent area → Delete account, behind the parent gate) that deletes the account **and** its data. Deactivating or "freezing" doesn't count.
2. **Web:** a public page where someone can request deletion **without reinstalling the app**. It can be a simple form, but the steps must be on that page, not a link to the homepage. Enter this URL in the Data safety form.

### What is built

Both are built. Deletion is scheduled (30 days by default, set in `config/game-rules.js`), and signing in again cancels it. See [account-deletion.md](account-deletion.md) for how it works and what's left (hosting the web page and entering its URL in the Data safety form).
- Say in the privacy policy what is deleted and what is kept, and why (e.g. nothing kept, or anonymised logs for N days).

---

## 6. Permissions

Configured in `app.json` (`android.blockedPermissions` + plugin options). Current manifest:

| Permission | Why |
|---|---|
| `INTERNET` | Supabase API |
| `MODIFY_AUDIO_SETTINGS` | sound effects (expo-audio) |
| `VIBRATE` | haptic feedback |

Explicitly blocked: contacts, camera, microphone, location, external storage, `AD_ID`. The photo picker uses Android's system photo picker, which needs no permission.

**Check before every release** that the release build's manifest has nothing new:

```bash
npx expo prebuild --platform android --clean
grep -oE 'android.permission.[A-Z_]+' android/app/src/main/AndroidManifest.xml | sort -u
```

> `SYSTEM_ALERT_WINDOW` appears only in debug builds (React Native dev tools). Confirm it isn't in the release AAB: Play Console → App bundle explorer → Permissions.

---

## 7. Data safety form

Play Console → **App content → Data safety**. Answers for Lumio today:

**Overview**
- Does the app collect or share user data? **Yes, collects.**
- Is all user data encrypted in transit? **Yes** (HTTPS to Supabase).
- Can users request data deletion? **Yes**, via in-app + web URL (§5, to build first).
- Account creation: **Yes**, phone number + OTP. Provide the deletion URL.

**Data collected** (none is "shared" with third parties for their own use; Supabase and the SMS provider are *service providers*, which don't count as sharing)

| Data type (Play category) | Collected | Required? | Purpose |
|---|---|---|---|
| Personal info → Name | ✅ | Required | Account management, app functionality |
| Personal info → Phone number | ✅ | Required | Account management (login OTP) |
| Personal info → Email address | ✅ | Optional | Account management |
| Personal info → Other info (gender, age, class) | ✅ | Required (onboarding) | App functionality (personalised lessons) |
| Photos and videos → Photos | ✅ | Optional | App functionality (profile picture) |
| App activity → App interactions (progress, every onboarding/assessment answer, settings) | ✅ | Required | App functionality |
| Location, contacts, messages, audio, files, calendar | ❌ | | |
| Device or other IDs | ❌ | | |
| Financial info | ❌ | | |

- **Processed ephemerally?** No (stored).
- **Used for advertising or marketing?** **No.**

Update this form whenever a new data type, SDK or purpose is added (e.g. analytics, crash reporting).

---

## 8. Privacy policy

Required for every app, and for kids apps it must be specific. Host it at a **public URL** (not a PDF or a Google Doc that needs a login), link it in the Play listing, **and** link it inside the app (sign-up consent screen and Settings).

It must cover:
- Who you are, plus contact details (email and address) and a grievance officer for India (DPDP).
- That the app is for children and is used with **parental consent**, and how consent is obtained.
- Exactly what is collected (the §7 table), why, and the legal basis.
- Where data is stored (Supabase region: **eu-west-1, Ireland**) and the service providers (Supabase, SMS provider).
- That there are no ads, no tracking, no profiling and no sale of data.
- Retention periods.
- Parents' rights: view, correct and delete data, and withdraw consent. How to do each, including the deletion URL.
- Security measures (encryption in transit, access limited per user).
- How you'll notify parents of changes.
- The effective date and version.

---

## 9. Ads and in-app purchases

**Today:** no ads and no purchases. Gems are earned, not bought.

If you add them later:
- **Ads:** only [Families Self-Certified Ads SDKs](https://support.google.com/googleplay/android-developer/answer/17122218), configured for child-directed treatment. No interest-based ads or remarketing, no ads at launch, no full-screen ads without a clear close, and no more than one ad placement per page. No gambling, dating, alcohol or violent ad content.
- **Purchases / subscriptions:** Google Play Billing only. Put the purchase screen **behind the parent gate**, show real prices clearly, and keep gems distinct from money.
- Declare both in the store listing and Play Console, and tell existing users in "What's new".

---

## 10. Technical requirements

| Item | Requirement | Lumio |
|---|---|---|
| Target API | New apps and updates must target [Android 16 / API 36](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en-GB) (since 31 Aug 2026) | ✅ targetSdk 36, minSdk 24 |
| Format | Android App Bundle (`.aab`) | via EAS (below) |
| Signing | Play App Signing (Google holds the app signing key, you keep an upload key) | EAS manages the upload key |
| Package name | Permanent once published | `com.shubham4538.kidslearningapp`. **Decide the final name before the first upload** (e.g. `com.<company>.lumio`) |
| Version | `versionCode` must increase every upload | `eas.json` production has `autoIncrement: true` |
| 64-bit | Required | ✅ React Native builds arm64 |

### Build and upload

```bash
npx eas login
# production AAB (cloud build, signed)
npx eas build -p android --profile production
# upload to a Play track (first upload of a new app must be done manually in Play Console)
npx eas submit -p android --profile production
```

For EAS Submit, create a Google Cloud service account with Play Console API access and add its JSON key path to `eas.json` under `submit.production.android.serviceAccountKeyPath`. Never commit that key.

Set production environment variables (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_KEY`) as EAS environment variables. `.env.local` isn't uploaded.

---

## 11. Play Console app content forms

Play Console → **Policy and programs → App content**:

1. **Privacy policy:** the URL from §8.
2. **App access:** login uses phone OTP, so reviewers need credentials. Add a Supabase **test phone number** with a fixed OTP (Authentication → Providers → Phone → Test phone numbers, e.g. `91XXXXXXXXXX=123456`) and give the number and code in "App access → instructions". Keep that test account onboarded with sample progress.
3. **Ads:** "No, my app does not contain ads."
4. **Content rating:** complete the IARC questionnaire (education, no violence, no user interaction, no purchases), which typically gives "Everyone" / "3+".
5. **Target audience and content:** select the child age groups the app is really designed for. Lumio's content spans 3–16, so the options are "5 and under", "6–8", "9–12", "13–15" and "16–17". Don't select 18+. Selecting only child groups means the full Families policy applies (§4).
6. **News app:** No.
7. **Data safety:** §7.
8. **Government app / financial features / health:** No.
9. **Families:** confirm Families policy compliance, and declare there are no ads SDKs.

---

## 12. Before-you-submit checklist

**Must do in the app**
- [ ] Parent-first sign-up with a consent screen; store the consent (§3)
- [ ] Parent gate on Settings, Edit profile, Change phone, Delete account and external links (§3)
- [ ] In-app **Delete account** plus server function (§5)
- [ ] Privacy policy and Terms linked in the app (§8)
- [ ] Real SMS provider in Supabase (Twilio / MSG91 / Textlocal), placeholders removed
- [ ] App name "Lumio", final icon, adaptive icon, splash (`app.json`)
- [ ] Final package name decided (§10)
- [ ] Leaderboard shows no full names or photos of other children (first name / avatar only)
- [ ] Replace placeholder screens (Rewards / Leaderboard / Shop mock data), or hide them
- [ ] Release build tested on a real device; permissions re-checked (§6)

**Must do outside the app**
- [ ] Privacy policy page and account-deletion page live on your domain
- [ ] Support email monitored
- [ ] Supabase production project: backups, separate from dev; test numbers only for the reviewer account
- [ ] Play Console forms (§11) completed
- [ ] Closed test with the required testers for 14 days (personal accounts, §2)

---

## 13. Store listing

| Asset | Spec |
|---|---|
| App name | ≤ 30 characters, e.g. "Lumio: Learn & Play" |
| Short description | ≤ 80 characters |
| Full description | ≤ 4000 characters. Describe what the child learns; mention parental consent and that there are no ads |
| App icon | 512×512 PNG, 32-bit, ≤ 1 MB |
| Feature graphic | 1024×500 JPG/PNG |
| Phone screenshots | 2–8, 16:9 or 9:16, min 320 px, max 3840 px |
| Category | Education (also tag Families/Kids) |
| Contact | email (required), website, phone (optional) |

Rules for kids listings: no misleading claims ("#1", "best"), no fake reviews or incentivised ratings, screenshots must show the real app, and imagery must be appropriate for children. Don't target children with a listing that suggests ads or purchases the app doesn't have.

---

## 14. Release flow

1. **Internal testing** (up to 100 testers, minutes to go live): upload the first AAB here.
2. **Closed testing:** the 14-day tester requirement for new personal accounts (§2).
3. **Production:** apply for production access (personal accounts), then create a release and send it for review. Families apps often take longer to review (several days).
4. Use a **staged rollout** (e.g. 10% → 50% → 100%) for updates.
5. After launch: keep the Data safety form, privacy policy and target audience accurate on every update.

---

## Sources

- [Google Play Families Policies](https://support.google.com/googleplay/android-developer/answer/17122218)
- [Target API level requirements](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en-GB)
- [Data safety form and account deletion (Play community guide)](https://support.google.com/googleplay/android-developer/community-guide/246344978/about-the-data-safety-form-and-account-deletion?hl=en)
- [App testing requirements for new personal developer accounts](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Google Play policy deadlines](https://support.google.com/googleplay/android-developer/table/12921780?hl=en)
- [DPDP Rules 2025 — children's data and parental consent (summary)](https://xident.io/blog/india-dpdp-age-verification-verifiable-parental-consent-childrens-data-2026/)
- [DPDP Rules 2025 (overview)](https://en.wikipedia.org/wiki/Digital_Personal_Data_Protection_Rules,_2025)
