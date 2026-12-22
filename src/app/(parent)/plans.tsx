import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Toast from "react-native-toast-message";

import SafeLayoutScroll from "@/components/layouts/safe-layout-scroll";
import ButtonPrimaryAnimated from "@/components/ui/buttons/ButtonPrimaryAnimated";
import HeaderBack from "@/components/ui/header-back";
import {
  CURRENT_PLAN_ID,
  DUMMY_PLANS,
  formatRupees,
  PlanId,
  SubscriptionPlan,
} from "@/constants/subscriptions";
import { feedback } from "@/lib/feedback";
import { colors } from "@/theme/tokens";

export default function ParentPlansScreen() {
  const [selectedId, setSelectedId] = useState<PlanId>("premium_yearly");

  const currentPlan =
    DUMMY_PLANS.find((p) => p.id === CURRENT_PLAN_ID) ?? DUMMY_PLANS[0];
  const selectedPlan =
    DUMMY_PLANS.find((p) => p.id === selectedId) ?? DUMMY_PLANS[0];
  const isCurrent = selectedPlan.id === CURRENT_PLAN_ID;

  const onSelect = (id: PlanId) => {
    feedback.select();
    setSelectedId(id);
  };

  const onContinue = () => {
    feedback.tap();
    // TODO: wire to Razorpay / web checkout flow once live
    Toast.show({
      type: "info",
      text1: `${selectedPlan.name} selected`,
      text2: "Payments aren't connected yet.",
    });
  };

  return (
    <>
      <HeaderBack title="Subscription plans" />
      <SafeLayoutScroll padding={40}>
        {/* Current plan banner */}
        <View style={styles.currentBanner}>
          <View style={styles.currentIcon}>
            <Ionicons name="sparkles" size={22} color={colors.primaryDark} />
          </View>
          <View style={styles.currentBody}>
            <Text style={styles.currentLabel}>CURRENT PLAN</Text>
            <Text style={styles.currentName}>{currentPlan.name}</Text>
            <Text style={styles.currentDesc}>{currentPlan.description}</Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>CHOOSE A PLAN</Text>

        {/* Plans list */}
        <View style={styles.plans}>
          {DUMMY_PLANS.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              active={plan.id === CURRENT_PLAN_ID}
              selected={plan.id === selectedId}
              onPress={() => onSelect(plan.id)}
            />
          ))}
        </View>

        {/* Action */}
        <View style={styles.footer}>
          <ButtonPrimaryAnimated
            title={
              isCurrent
                ? "Current plan"
                : `Continue with ${selectedPlan.name}`
            }
            disabled={isCurrent}
            onPress={onContinue}
          />
          <Text style={styles.footnote}>
            Dummy preview plans. One subscription covers all child profiles on
            this account.
          </Text>
        </View>
      </SafeLayoutScroll>
    </>
  );
}

function PlanCard({
  plan,
  active,
  selected,
  onPress,
}: {
  plan: SubscriptionPlan;
  active: boolean;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.planCard, selected && styles.planCardSelected]}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      {plan.badge && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{plan.badge}</Text>
        </View>
      )}

      <View style={styles.planHeader}>
        <View style={styles.planTitleWrap}>
          <Text style={styles.planName}>{plan.name}</Text>
          {active && (
            <View style={styles.activePill}>
              <Text style={styles.activePillText}>Current</Text>
            </View>
          )}
        </View>

        <View style={styles.priceWrap}>
          <Text style={styles.price}>{formatRupees(plan.price)}</Text>
          <Text style={styles.period}>/ {plan.period}</Text>
        </View>
      </View>

      <Text style={styles.planDesc}>{plan.description}</Text>

      <View style={styles.divider} />

      <View style={styles.features}>
        {plan.features.map((feat) => (
          <View key={feat} style={styles.featureRow}>
            <Ionicons
              name="checkmark-circle"
              size={18}
              color={selected ? colors.primary : colors.success}
            />
            <Text style={styles.featureText}>{feat}</Text>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Current plan banner
  currentBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primaryBg + "50",
    marginBottom: 24,
  },
  currentIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primaryBg,
    alignItems: "center",
    justifyContent: "center",
  },
  currentBody: {
    flex: 1,
  },
  currentLabel: {
    fontFamily: "QuicksandBold",
    fontSize: 11,
    color: colors.primaryDark,
    letterSpacing: 0.8,
  },
  currentName: {
    fontFamily: "QuicksandBold",
    fontSize: 19,
    color: colors.text,
    marginTop: 2,
  },
  currentDesc: {
    fontFamily: "QuicksandMedium",
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },

  // Plans
  sectionLabel: {
    fontFamily: "QuicksandBold",
    fontSize: 12,
    color: colors.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  plans: {
    gap: 14,
    marginBottom: 24,
  },
  planCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  planCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryBg + "20",
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.lavenderBg,
    borderWidth: 1,
    borderColor: colors.lavenderBorder,
    marginBottom: 10,
  },
  badgeText: {
    fontFamily: "QuicksandBold",
    fontSize: 11,
    color: colors.lavenderDark,
  },
  planHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  planTitleWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  planName: {
    fontFamily: "QuicksandBold",
    fontSize: 17,
    color: colors.text,
  },
  activePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: colors.successBg,
    borderWidth: 1,
    borderColor: colors.successBorder,
  },
  activePillText: {
    fontFamily: "QuicksandBold",
    fontSize: 11,
    color: colors.success,
  },
  priceWrap: {
    alignItems: "flex-end",
  },
  price: {
    fontFamily: "QuicksandBold",
    fontSize: 20,
    color: colors.text,
  },
  period: {
    fontFamily: "QuicksandSemibold",
    fontSize: 11,
    color: colors.textSecondary,
  },
  planDesc: {
    fontFamily: "QuicksandMedium",
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 6,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  features: {
    gap: 8,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  featureText: {
    flex: 1,
    fontFamily: "QuicksandSemibold",
    fontSize: 13,
    color: colors.text,
  },

  // Footer
  footer: {
    gap: 10,
  },
  footnote: {
    fontFamily: "QuicksandMedium",
    fontSize: 12,
    color: colors.textMuted,
    textAlign: "center",
  },
});
