import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/context/auth-context";
import {
  consumeFeature,
  Entitlement,
  fetchEntitlements,
  fetchPlans,
} from "@/services/subscription.service";

export const subscriptionKeys = {
  entitlements: (userId?: string) => ["entitlements", userId] as const,
  plans: ["plans"] as const,
};

const PLANS_STALE_MS = 30 * 60 * 1000;

// The child's plan and every feature's limit and usage, plus helpers:
//   can("leaderboard")          is a toggle on?
//   can("max_level", 3)         is level 3 within the cap?
//   can("hints_per_day")        any uses left today?
//   remaining("hints_per_day")  uses left (null = unlimited)
// Advisory only: the server enforces every limit itself.
export function useEntitlements() {
  const userId = useAuth().session?.user.id;
  const query = useQuery({
    queryKey: subscriptionKeys.entitlements(userId),
    queryFn: fetchEntitlements,
    enabled: !!userId,
  });

  const feature = (key: string): Entitlement | undefined =>
    query.data?.features.find((f) => f.key === key);

  // While loading (or for an unknown key) everything is allowed; the server
  // still says no if it must
  const can = (key: string, value?: number) => {
    const f = feature(key);
    if (!f) return true;
    if (!f.enabled) return false;
    if (f.kind === "quota") return f.remaining === null || f.remaining > 0;
    if (f.kind === "cap") return f.limit === null || value === undefined || value <= f.limit;
    return true;
  };

  const remaining = (key: string) => feature(key)?.remaining ?? null;

  return { ...query, plan: query.data?.plan, feature, can, remaining };
}

export function usePlans() {
  return useQuery({ queryKey: subscriptionKeys.plans, queryFn: fetchPlans, staleTime: PLANS_STALE_MS });
}

// After anything that uses a limit, the usage numbers refresh
export function useRefreshEntitlements() {
  const userId = useAuth().session?.user.id;
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: subscriptionKeys.entitlements(userId) });
}

// For features the app enforces itself (see docs/subscriptions.md)
export function useConsumeFeature() {
  const refresh = useRefreshEntitlements();
  return useMutation({ mutationFn: consumeFeature, onSettled: refresh });
}
