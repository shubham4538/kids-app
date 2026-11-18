# Account deletion

Google Play requires both an in-app way and a web page to delete an account **and its data**. Both are built and both use the same server functions. Deletion is **scheduled**: the account is deleted after a waiting period, and signing in again during that time cancels it.

## The setting

`config/game-rules.js`:

```js
account: { deletionGraceDays: 30 },   // 0 = delete immediately
```

After changing it, run `node scripts/generate-question-seeds.js`, then apply `supabase/seeds/02_game_rules.sql` (see the README). The app reads the value to show "Delete in 30 days".

## How it works

| Where | How |
|---|---|
| App | Profile → **Parent area** (parent gate) → **Delete account and all data** → confirm "Delete in 30 days" |
| Web | `web/delete-account/index.html`: sign in with the child's phone number (OTP) → type `DELETE` → confirm |

1. The child's photos are removed from the `avatars` bucket straight away. Files can't be deleted later from the database.
2. `request_account_deletion()` sets `profiles.deletion_due_at` to now + `deletion_grace_days`. Asking again keeps the first date.
3. The child is **signed out**.
4. **Signing in again before the date cancels the deletion.** A trigger on `auth.users.last_sign_in_at` clears the schedule (migration `…24_sign_in_cancels_deletion.sql`). Token refreshes don't count, only a real sign-in. A device that is still signed in can also tap **Cancel deletion** in the Parent area. Home shows a banner while deletion is scheduled.
5. Every day at 03:00 UTC a `pg_cron` job (`purge-due-account-deletions`) runs `purge_due_deletions()`. It deletes the `auth.users` row of every account whose date has passed. That cascades to the profile and **every** table with the child's data: progress, attempts, answers, hints, wallet, badges, quests, plans, payments, usage, bag, purchases and push tokens.

With `deletionGraceDays: 0` the account is deleted at once instead.

Payment records at Razorpay stay with Razorpay, as the law requires.

## Before release

- Host the `web/` folder (with `web/config.js` filled in from `web/config.example.js`). The deletion page is then at `https://<your-site>/delete-account/`.
- Enter that URL in Play Console → **Data safety → Data deletion**, and say there that deletion completes within 30 days.
- Mention both ways and the waiting period in the privacy policy.

## Useful SQL

```sql
-- accounts waiting to be deleted
select id, name, deletion_requested_at, deletion_due_at from public.profiles where deletion_due_at is not null;
-- run the purge now (the cron job does this daily)
select public.purge_due_deletions();
-- the scheduled job
select * from cron.job;
select * from cron.job_run_details order by start_time desc limit 5;
```

## Adding a new table with child data

Give it `user_id uuid not null references public.profiles on delete cascade`, and deletion covers it automatically. If it stores **files**, delete them in `requestAccountDeletion` (`src/services/profile.service.ts`) and in the web page.
