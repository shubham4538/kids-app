import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useFocusEffect } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import StateView from "@/components/layouts/state-view";
import ProgressBar from "@/components/lesson/progress-bar";
import ParentGate from "@/components/subscription/parent-gate";
import ButtonPrimaryAnimated from "@/components/ui/buttons/ButtonPrimaryAnimated";
import HeaderBack from "@/components/ui/screen-header";
import { NO_LINK_MESSAGE, UPGRADE_URL } from "@/constants/subscriptions";
import { useEntitlements, usePlans } from "@/hooks/use-entitlements";
import { Plan } from "@/services/subscription.service";
import {
  borders,
  colors,
  fonts,
  fontSizes,
  radii,
  spacing,
} from "@/theme/tokens";

const ICON_SIZE = 14;
const PERIOD_LABEL = {
  day: "a day",
  week: "a week",
  month: "a month",
} as const;

const price = (plan: Plan) =>
  plan.price_paise === 0
    ? "Free"
    : `${plan.currency === "INR" ? "₹" : `${plan.currency} `}${plan.price_paise / 100}`;

// How a plan's value for one feature reads, e.g. "5 a day", "Levels 1–2", "Unlimited"
function featureValue(
  kind: string,
  period: keyof typeof PERIOD_LABEL | null,
  row: Plan["features"][number] | undefined,
) {
  if (!row?.enabled) return null;
  if (kind === "toggle") return "Included";
  if (row.limit_value === null) return "Unlimited";
  if (kind === "cap") return `Up to ${row.limit_value}`;
  return `${row.limit_value} ${period ? PERIOD_LABEL[period] : ""}`.trim();
}

export default function PlansScreen() {
  const ent = useEntitlements();
  const plans = usePlans();
  const [gateOpen, setGateOpen] = useState(false);

  // Coming back from the browser after paying: show the new plan
  const { refetch } = ent;
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  if (ent.isPending || plans.isPending) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <HeaderBack title="Plans" />
        <StateView kind="loading" />
      </SafeAreaView>
    );
  }
  if (ent.error || plans.error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <HeaderBack title="Plans" />
        <StateView
          kind="error"
          onRetry={() => {
            ent.refetch();
            plans.refetch();
          }}
        />
      </SafeAreaView>
    );
  }

  const current = ent.data.plan;
  const quotas = ent.data.features.filter(
    (f) => f.kind === "quota" && f.enabled,
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBack title="Plans" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.current}>
          <Text style={styles.label}>YOUR PLAN</Text>
          <View style={styles.row}>
            <Text style={styles.currentName}>{current.name}</Text>
            {current.test_mode && <Text style={styles.testBadge}>TEST</Text>}
          </View>
          <Text style={styles.muted}>
            {current.ends_at
              ? `Active until ${new Date(current.ends_at).toLocaleDateString()}`
              : "Free forever"}
          </Text>

          {quotas.map((f) => (
            <View key={f.key} style={styles.usage}>
              <View style={styles.row}>
                <Text style={styles.usageName}>{f.name}</Text>
                <Text style={styles.muted}>
                  {f.limit === null
                    ? `${f.used} used · unlimited`
                    : `${f.used} / ${f.limit}`}
                </Text>
              </View>
              {f.limit !== null && (
                <ProgressBar
                  current={f.used}
                  total={f.limit}
                  progressColor={colors.accent}
                />
              )}
            </View>
          ))}
        </View>

        {plans.data.map((plan) => {
          const isCurrent = plan.id === current.id;
          return (
            <View
              key={plan.id}
              style={[styles.plan, isCurrent && styles.planCurrent]}
            >
              <View style={styles.row}>
                <Text style={styles.planName}>{plan.name}</Text>
                <Text style={styles.price}>
                  {price(plan)}
                  {plan.duration_days ? (
                    <Text style={styles.muted}>
                      {" "}
                      / {plan.duration_days} days
                    </Text>
                  ) : null}
                </Text>
              </View>
              {plan.description ? (
                <Text style={styles.muted}>{plan.description}</Text>
              ) : null}

              {ent.data.features.map((f) => {
                const value = featureValue(
                  f.kind,
                  f.period,
                  plan.features.find((x) => x.feature_key === f.key),
                );
                return (
                  <View key={f.key} style={styles.featureRow}>
                    <FontAwesome6
                      name={value ? "circle-check" : "circle-xmark"}
                      size={ICON_SIZE}
                      color={value ? colors.success : colors.gray300}
                      solid
                    />
                    <Text style={styles.featureName}>{f.name}</Text>
                    <Text style={styles.featureValue}>
                      {value ?? "Not included"}
                    </Text>
                  </View>
                );
              })}
              {isCurrent && <Text style={styles.currentTag}>Current plan</Text>}
            </View>
          );
        })}

        {UPGRADE_URL ? (
          <ButtonPrimaryAnimated
            title="Upgrade (grown-ups)"
            onPress={() => setGateOpen(true)}
          />
        ) : (
          <Text style={styles.note}>{NO_LINK_MESSAGE}</Text>
        )}
      </ScrollView>

      <ParentGate
        visible={gateOpen}
        onCancel={() => setGateOpen(false)}
        onPass={() => {
          setGateOpen(false);
          WebBrowser.openBrowserAsync(UPGRADE_URL);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  current: {
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radii["2xl"],
    backgroundColor: colors.accentSoft,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.xs,
    color: colors.accent,
    letterSpacing: 1,
  },
  currentName: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: fontSizes["2xl"],
    color: colors.text,
  },
  testBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
    backgroundColor: colors.amberSoft,
    fontFamily: fonts.bold,
    fontSize: fontSizes.xs,
    color: colors.streak,
  },
  usage: {
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  usageName: {
    fontFamily: fonts.semibold,
    fontSize: fontSizes.sm,
    color: colors.text,
  },
  muted: {
    fontFamily: fonts.medium,
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  plan: {
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radii["2xl"],
    borderWidth: borders.thin,
    borderBottomWidth: borders.raised,
    borderColor: colors.border,
  },
  planCurrent: {
    borderColor: colors.accent,
  },
  planName: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: fontSizes.lg,
    color: colors.text,
  },
  price: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.lg,
    color: colors.accent,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  featureName: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: fontSizes.sm,
    color: colors.text,
  },
  featureValue: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  currentTag: {
    alignSelf: "flex-start",
    fontFamily: fonts.bold,
    fontSize: fontSizes.xs,
    color: colors.accent,
  },
  note: {
    fontFamily: fonts.semibold,
    fontSize: fontSizes.md,
    color: colors.textMuted,
    textAlign: "center",
  },
});
