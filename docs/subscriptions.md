# Subscriptions guide

Plans, features and limits are **data, not code**. You define them in one file, the server enforces them, and the app reads them. Payments go through Razorpay on a website; there is no in-app purchase.

## How it fits together

```
config/subscriptions.js ──generate──> supabase/seeds/04_subscriptions.sql ──> plans / features / plan_features
                                                                                  │
app: useEntitlements(), <FeatureGate>, Plans screen <── get_entitlements() ───────┤
server: start_lesson, get_hint, get_leaderboard, use_feature ── sub_use / sub_require (enforce + count)
                                                                                  │
web/checkout ──> create-order (Edge Function) ──> Razorpay ──webhook──> razorpay-webhook ──> payment_update ──> subscriptions
```

## Files

| File | What it's for |
|---|---|
| `config/subscriptions.js` | **Edit this.** Features, plans, prices and each plan's limits |
| `supabase/migrations/…14_subscriptions.sql`, `…15_payment_state_machine.sql` | Tables and server logic (enforcement, usage, payments) |
| `src/hooks/use-entitlements.ts` | `useEntitlements()`, `can()`, `remaining()`, `usePlans()`, `useConsumeFeature()` |
| `src/components/subscription/` | `FeatureGate`, `LockedView` (+ `blockMessage`), `ParentGate` |
| `src/constants/subscriptions.ts` | App texts: block messages, the no-link message, `UPGRADE_URL`, parent-gate numbers |
| `src/app/(app)/plans.tsx` | Plans screen (Profile → My plan) |
| `supabase/functions/create-order`, `supabase/functions/razorpay-webhook` | Payment Edge Functions |
| `web/checkout/` | The checkout web page for parents |

## Feature kinds

| kind | Meaning | Value in a plan |
|---|---|---|
| `toggle` | On or off | `true` / `false` |
| `quota` | N uses per `day` / `week` / `month`, counted in `feature_usage` | number, `null` = unlimited, `false` = off |
| `cap` | A ceiling, not counted (e.g. highest level) | number, `null` = unlimited, `false` = off |

Today's features: `lessons_per_day` (quota), `hints_per_day` (quota), `max_level` (cap), `leaderboard` (toggle). Periods reset in the time zone from `config/game-rules.js`.

## Change a price, limit or plan

1. Edit `config/subscriptions.js`, for example `free.features.lessons_per_day: 10`.
2. Regenerate the seeds and push:
   ```bash
   node scripts/generate-question-seeds.js
   npx supabase db push --include-seed --db-url "$DB_URL"
   psql "$DB_URL" -f supabase/seeds/04_subscriptions.sql   # db push doesn't re-run CHANGED seed files
   ```
No app release is needed. Removing a plan from the config deactivates it (existing subscribers keep it until it ends). Exactly one plan must have `isDefault: true`.

## Add a new feature

1. Add it to `features` in the config, and give it a value in **every** plan.
2. Enforce it. Pick whichever fits:
   - **Server action** (best): in the SQL function that does the work, call
     `perform public.sub_use(v_user, 'my_feature');` for a quota, or
     `perform public.sub_require(v_user, 'my_feature', <value>);` for a toggle or cap.
     Add this in a new migration that re-defines that function.
   - **App-only feature:** call `useConsumeFeature().mutate("my_feature")` before using it (this counts it on the server and errors when it's used up), and wrap the screen in `<FeatureGate feature="my_feature">`.
3. Optionally add messages in `BLOCK_MESSAGES` (`src/constants/subscriptions.ts`).
4. Regenerate and push (as above).

## Use it in the app

```tsx
const { plan, can, remaining, feature } = useEntitlements();
can("leaderboard");          // toggle on?
can("max_level", 3);         // within the cap?
remaining("hints_per_day");  // uses left today (null = unlimited)

<FeatureGate feature="leaderboard"><Leaderboard /></FeatureGate>

// Errors from the server: LM001 = not in the plan, LM002 = limit used up
const block = toPlanBlock(error);      // { reason: "locked" | "limit", feature }
if (block) return <LockedView block={block} />;
```

The app only uses these to show the right screen. **The server is the real check**, so a modified app can't skip limits.

## Tracking

| Table | What it records |
|---|---|
| `feature_usage` | Uses per child, feature and period |
| `subscriptions` | Every plan period: source (`razorpay` / `manual` / `trial`), test or live, start and end, status |
| `payments` | Every order: amount, Razorpay order and payment ids, status, last webhook payload |
| `lesson_attempt_hints` | Which hints were opened (the hint penalty uses this, not the app's word) |

A plan is active while `now()` is between `starts_at` and `ends_at` and its status is `active`. When it ends, the child is back on the default plan automatically; no job is needed. Buying again before the end **extends** the plan: the new period starts when the current one ends.

Payment status only moves `created → paid | failed`, `failed → paid`, `paid → refunded`. `refunded` is final. Duplicate or late webhooks are ignored, and a wrong amount is rejected.

## Give a plan by hand (support / testing)

In the SQL editor (or `psql "$DB_URL"`):
```sql
-- 30 days of Premium, marked as test
select public.grant_plan('<user uuid>', 'premium_monthly', 30, true);
-- end it early
update public.subscriptions set ends_at = now() where user_id = '<user uuid>' and status = 'active';
```
The user id is in Authentication → Users, or `select id from profiles where phone = '+91…'`.

## Razorpay setup

1. In Razorpay, use **Test mode** and create API keys (`rzp_test_…`).
2. Log in to the Supabase CLI and link the project (one time):
   ```bash
   npx supabase login
   npx supabase link --project-ref <project-ref>
   ```
3. Set the secrets. They live on the server only, **never** in `.env.local`, because `EXPO_PUBLIC_*` values are shipped inside the app:
   ```bash
   npx supabase secrets set RAZORPAY_KEY_ID=rzp_test_xxx RAZORPAY_KEY_SECRET=xxx \
     RAZORPAY_WEBHOOK_SECRET=<any long random string> PAYMENTS_TEST_MODE=true \
     CHECKOUT_ORIGIN=https://<where the checkout page is hosted>
   ```
   `PAYMENTS_TEST_MODE` defaults to `true`. In test mode the function **refuses** `rzp_live_` keys, and in live mode it refuses `rzp_test_` keys.
4. Deploy the functions:
   ```bash
   npx supabase functions deploy create-order
   npx supabase functions deploy razorpay-webhook   # verify_jwt=false comes from supabase/config.toml
   ```
5. In the Razorpay dashboard go to **Webhooks → Add**:
   URL `https://<project-ref>.supabase.co/functions/v1/razorpay-webhook`, secret = `RAZORPAY_WEBHOOK_SECRET`, events `payment.captured`, `payment.failed`, `refund.processed`.
6. Set up the checkout page: copy `web/config.example.js` to `web/config.js`, fill in the Supabase URL and publishable key, then host the `web` folder on any static host (Vercel, Netlify, your website). The checkout page is `/checkout/`.
7. Test it: open the page, sign in with a test phone number, pick a plan, pay with a [Razorpay test card](https://razorpay.com/docs/payments/payments/test-card-details/). The app's Plans screen should show the plan with a **TEST** badge.

**Test the webhook without paying:** create an order with the page (or `select public.payment_created(...)`), then send a signed fake Razorpay event to the deployed function:
```bash
WEBHOOK_URL=https://<project-ref>.supabase.co/functions/v1/razorpay-webhook \
RAZORPAY_WEBHOOK_SECRET=<same secret> node scripts/simulate-razorpay-webhook.js <order_id> paid 19900
```
Use `failed` or `refunded` instead of `paid` to test those paths.

**Going live:** switch Razorpay to Live keys, then set `PAYMENTS_TEST_MODE=false` and the live keys in secrets. Add a live webhook with the same URL.

## Google Play rules (important)

- An app on Google Play that sells digital features **must not link to or mention paying elsewhere** unless you're enrolled in Google's alternative billing ("User Choice Billing", India), and then Play Billing must be offered too. So **`EXPO_PUBLIC_UPGRADE_URL` is empty by default**: the Plans screen only says "Ask a parent to upgrade". Parents find the checkout page through your website, email or school.
- Set `EXPO_PUBLIC_UPGRADE_URL` only for builds where linking is allowed. Anything about buying is always behind the **parent gate** (a multiplication question), which kids apps in the Families program require.
- Data safety form: declare purchase history (payments) if you go live.
