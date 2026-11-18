import { ReactNode } from "react";

import LockedView from "@/components/subscription/locked-view";
import { useEntitlements } from "@/hooks/use-entitlements";

type FeatureGateProps = {
  feature: string; // a key from config/subscriptions.js
  value?: number; // for "cap" features, e.g. the level number
  children: ReactNode;
  fallback?: ReactNode; // shown instead of the default locked screen
};

// Renders children only when the child's plan allows the feature:
//   <FeatureGate feature="leaderboard"><Leaderboard /></FeatureGate>
export default function FeatureGate({ feature, value, children, fallback }: FeatureGateProps) {
  const { can, feature: get } = useEntitlements();
  if (can(feature, value)) return <>{children}</>;

  const f = get(feature);
  const reason = f?.enabled && f.kind === "quota" ? "limit" : "locked";
  return <>{fallback ?? <LockedView block={{ reason, feature }} limit={f?.limit} />}</>;
}
