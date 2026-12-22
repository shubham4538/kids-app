export type PlanId = "free" | "premium_monthly" | "premium_yearly";

export type SubscriptionPlan = {
  id: PlanId;
  name: string;
  description: string;
  price: number;
  period: string;
  badge?: string;
  features: string[];
};

// TODO: replace with live entitlements & plans from Supabase (`get_entitlements`)
export const CURRENT_PLAN_ID: PlanId = "free";

export const DUMMY_PLANS: SubscriptionPlan[] = [
  {
    id: "free",
    name: "Free",
    description: "Learn a little every day",
    price: 0,
    period: "forever",
    features: [
      "5 lessons per day",
      "3 hints per day",
      "Up to 2 levels per chapter",
    ],
  },
  {
    id: "premium_monthly",
    name: "Premium · Monthly",
    description: "Unlimited lessons, hints and every level",
    price: 199,
    period: "month",
    features: [
      "Unlimited lessons every day",
      "Unlimited hints",
      "Every level unlocked across all subjects",
      "All children under one account",
    ],
  },
  {
    id: "premium_yearly",
    name: "Premium · Yearly",
    description: "Everything in Premium, 12 months for the price of 8",
    price: 1599,
    period: "year",
    badge: "Best value · Save 33%",
    features: [
      "Unlimited lessons every day",
      "Unlimited hints",
      "Every level unlocked across all subjects",
      "All children under one account",
    ],
  },
];

export function formatRupees(amount: number) {
  return amount === 0 ? "₹0" : `₹${amount.toLocaleString("en-IN")}`;
}
