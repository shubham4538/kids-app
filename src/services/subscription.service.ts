import { supabase } from "@/lib/supabase";

export type FeatureKind = "toggle" | "quota" | "cap";

export type Entitlement = {
  key: string;
  name: string;
  kind: FeatureKind;
  period: "day" | "week" | "month" | null;
  enabled: boolean;
  limit: number | null; // null = unlimited
  used: number;
  remaining: number | null; // quota only; null = unlimited
};

export type Entitlements = {
  plan: { id: string; name: string; is_default: boolean; ends_at: string | null; test_mode: boolean };
  features: Entitlement[];
};

export type Plan = {
  id: string;
  name: string;
  description: string;
  price_paise: number;
  currency: string;
  duration_days: number | null;
  is_default: boolean;
  features: { feature_key: string; enabled: boolean; limit_value: number | null }[];
};

// Why the server refused: LM001 = not in the plan, LM002 = limit used up
export type PlanBlock = { reason: "locked" | "limit"; feature: string };

export function toPlanBlock(error: unknown): PlanBlock | null {
  const e = error as { code?: string; message?: string } | null;
  if (e?.code !== "LM001" && e?.code !== "LM002") return null;
  return { reason: e.code === "LM001" ? "locked" : "limit", feature: e.message?.split(":")[1] ?? "" };
}

export async function fetchEntitlements() {
  const { data, error } = await supabase.rpc("get_entitlements");
  if (error) throw error;
  return data as Entitlements;
}

export async function fetchPlans() {
  const { data, error } = await supabase
    .from("plans")
    .select("id, name, description, price_paise, currency, duration_days, is_default, features:plan_features(feature_key, enabled, limit_value)")
    .order("sort_order");
  if (error) throw error;
  return data as Plan[];
}

// Counts one use of a feature the app enforces itself; throws LM001/LM002
export async function consumeFeature(key: string) {
  const { data, error } = await supabase.rpc("use_feature", { p_key: key });
  if (error) throw error;
  return data as number | null;
}

// The hint text; counts one "hints_per_day" use the first time
export async function fetchHint(attemptId: string, questionId: string) {
  const { data, error } = await supabase.rpc("get_hint", { p_attempt_id: attemptId, p_question_id: questionId });
  if (error) throw error;
  return data as string;
}
