// App-side subscription settings. Plans, prices and limits are NOT here:
// they come from the database (config/subscriptions.js). See docs/subscriptions.md

// Where a parent can buy a plan. Empty = the app shows no link or price to
// pay outside Google Play (required for a Play-distributed app that doesn't
// use Play Billing). Set EXPO_PUBLIC_UPGRADE_URL only for builds where an
// external link is allowed (e.g. User Choice Billing, or outside Play).
export const UPGRADE_URL = process.env.EXPO_PUBLIC_UPGRADE_URL ?? "";

// Shown on the Plans screen when UPGRADE_URL is empty (no external link)
export const NO_LINK_MESSAGE = "Want Premium? Ask a parent to upgrade your account.";

// Shown when a feature is blocked. Keyed by feature key; `default` is used
// for keys without their own text. {limit} is replaced with the plan's limit.
export const BLOCK_MESSAGES: Record<string, { locked: string; limit: string }> = {
  lessons_per_day: {
    locked: "Lessons aren't part of your plan.",
    limit: "You've played all {limit} lessons for today. Come back tomorrow or ask a parent about Premium!",
  },
  hints_per_day: {
    locked: "Hints aren't part of your plan.",
    limit: "You've used all {limit} hints for today.",
  },
  max_level: {
    locked: "This level is part of Premium. Your plan opens the first {limit} levels of each chapter.",
    limit: "This level is part of Premium.",
  },
  leaderboard: {
    locked: "The leaderboard is part of Premium.",
    limit: "The leaderboard is part of Premium.",
  },
  default: {
    locked: "This is part of Premium.",
    limit: "You've reached today's limit.",
  },
};

// The parent gate before anything about buying: a sum a young child can't
// easily do. Numbers are picked between these bounds.
export const PARENT_GATE_RANGE = { min: 6, max: 12 };
