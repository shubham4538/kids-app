// Plans, features and limits. Nothing about subscriptions is hard-coded
// anywhere else: change this file, then run
//   node scripts/generate-question-seeds.js
//   npx supabase db push --include-seed --db-url "$DB_URL"   (+ re-run 04_subscriptions.sql, see README)
// Guide: docs/subscriptions.md

module.exports = {
  // What can be switched on/off or limited.
  //   kind "toggle": on or off                     (value true / false)
  //   kind "quota":  N uses per period, counted     (value number, null = unlimited, false = off)
  //   kind "cap":    a ceiling, not counted         (value number, null = unlimited, false = off)
  // period (quota only): "day" | "week" | "month"
  features: [
    { key: "lessons_per_day", name: "Lessons per day", kind: "quota", period: "day" },
    { key: "hints_per_day", name: "Hints per day", kind: "quota", period: "day" },
    { key: "max_level", name: "Levels open in each chapter", kind: "cap" },
    { key: "leaderboard", name: "Leaderboard", kind: "toggle" },
  ],

  // price is in rupees (stored as paise). days: how long one purchase lasts
  // (null = forever, only for the free plan). Exactly one plan is the default:
  // everyone without an active paid plan is on it.
  plans: [
    {
      id: "free",
      name: "Free",
      description: "Learn a little every day",
      price: 0,
      currency: "INR",
      days: null,
      isDefault: true,
      features: { lessons_per_day: 5, hints_per_day: 3, max_level: 2, leaderboard: true },
    },
    {
      id: "premium_monthly",
      name: "Premium · Monthly",
      description: "Unlimited lessons, hints and every level",
      price: 199,
      currency: "INR",
      days: 30,
      features: { lessons_per_day: null, hints_per_day: null, max_level: null, leaderboard: true },
    },
    {
      id: "premium_yearly",
      name: "Premium · Yearly",
      description: "Everything in Premium, 12 months for the price of 8",
      price: 1599,
      currency: "INR",
      days: 365,
      features: { lessons_per_day: null, hints_per_day: null, max_level: null, leaderboard: true },
    },
  ],
};
