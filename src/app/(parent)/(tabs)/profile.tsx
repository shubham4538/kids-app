import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import SafeLayoutScroll from "@/components/layouts/safe-layout-scroll";
import Section, { Separator } from "@/components/parent/section";
import LogOutButton from "@/components/ui/buttons/button-logout";
import { CURRENT_PLAN_ID, DUMMY_PLANS } from "@/constants/subscriptions";
import { useAuth } from "@/context/auth-context";
import { feedback } from "@/lib/feedback";
import { useActiveKid, useExitParentArea } from "@/hooks/use-parent";
import { colors } from "@/theme/tokens";
import { useParentLock } from "@/utils/parent-lock-state";

export default function ParentProfileScreen() {
  const { session } = useAuth();
  const { deviceMode, setDeviceMode } = useParentLock();
  const { list } = useActiveKid();
  const { exit, isParentPhone } = useExitParentArea();

  const phone = session?.user?.phone ? `+${session.user.phone}` : "Not set";
  const currentPlan =
    DUMMY_PLANS.find((p) => p.id === CURRENT_PLAN_ID) ?? DUMMY_PLANS[0];
  const joined = session?.user?.created_at
    ? new Date(session.user.created_at).toLocaleDateString(undefined, {
        month: "short",
        year: "numeric",
      })
    : "-";

  return (
    <SafeLayoutScroll edges={["top"]} padding={40}>
      {/* Identity */}
      <View style={styles.identity}>
        <View style={styles.identityIcon}>
          <Ionicons name="person" size={38} color={colors.primary} />
        </View>
        <Text style={styles.identityName}>Parent</Text>
        <Text style={styles.identityPhone}>{phone}</Text>
      </View>

      {/* Account */}
      <Section
        title="Account"
        icon="person-circle"
        iconColor={colors.lavenderDark}
        iconStyle={styles.iconLavender}
      >
        <TouchableOpacity
          style={styles.row}
          activeOpacity={0.7}
          onPress={() => {
            feedback.tap();
            router.push("/(parent)/change-phone");
          }}
        >
          <View style={styles.rowIcon}>
            <Ionicons name="call" size={18} color={colors.lavenderDark} />
          </View>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Phone number</Text>
            <Text style={styles.rowSubtitle}>{phone}</Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.textSecondary}
          />
        </TouchableOpacity>
        <Separator />
        <InfoRow icon="people" label="Children" value={`${list.length}`} />
        <Separator />
        <InfoRow icon="calendar" label="Member since" value={joined} />
      </Section>

      {/* Subscription */}
      <Section title="Subscription" icon="sparkles">
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>{currentPlan.name} plan</Text>
            <Text style={styles.rowSubtitle}>{currentPlan.description}</Text>
          </View>
          <View style={styles.planPill}>
            <Text style={styles.planPillText}>Active</Text>
          </View>
        </View>
        <Separator />
        <TouchableOpacity
          style={styles.row}
          activeOpacity={0.7}
          onPress={() => {
            feedback.tap();
            router.push("/(parent)/plans");
          }}
        >
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>View plans</Text>
            <Text style={styles.rowSubtitle}>
              Compare plans and unlock unlimited learning
            </Text>
          </View>
          <View style={[styles.rowIcon, styles.rowIconOrange]}>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.primaryDark}
            />
          </View>
        </TouchableOpacity>
      </Section>

      {/* Security */}
      <Section
        title="Security"
        icon="shield-checkmark"
        iconColor={colors.turquoiseDark}
        iconStyle={styles.iconTurquoise}
      >
        <ActionRow
          icon={isParentPhone ? "lock-closed" : "happy"}
          title={isParentPhone ? "Lock parent area" : "Switch to child mode"}
          subtitle={
            isParentPhone
              ? "Ask for the PIN again"
              : "Hand the phone back to your child"
          }
          onPress={exit}
        />
        {list.length > 1 && !isParentPhone && (
          <>
            <Separator />
            <ActionRow
              icon="swap-horizontal"
              title="Choose who's learning"
              subtitle="Pick a child profile, then leave the parent area"
              onPress={() => {
                feedback.tap();
                router.replace("/select-kid");
              }}
            />
          </>
        )}
      </Section>

      {/* This device */}
      <Section
        title="This device"
        icon="phone-portrait"
        iconColor={colors.skyDark}
        iconStyle={styles.iconSky}
      >
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Parent's phone</Text>
            <Text style={styles.rowSubtitle}>
              Always ask for the parent PIN when the app opens
            </Text>
          </View>
          <Switch
            value={deviceMode === "parent"}
            onValueChange={(v) => {
              feedback.select();
              setDeviceMode(v ? "parent" : "kid");
            }}
            trackColor={{ false: colors.border, true: colors.primaryBg }}
            thumbColor={colors.primary}
          />
        </View>
      </Section>

      <LogOutButton />
    </SafeLayoutScroll>
  );
}

/* ---------- Rows ---------- */

type IconName = keyof typeof Ionicons.glyphMap;

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: IconName;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={colors.lavenderDark} />
      </View>
      <Text style={[styles.rowTitle, styles.rowLabel]}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function ActionRow({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: IconName;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSubtitle}>{subtitle}</Text>
      </View>
      <View style={[styles.rowIcon, styles.rowIconTurquoise]}>
        <Ionicons name={icon} size={18} color={colors.turquoiseDark} />
      </View>
    </TouchableOpacity>
  );
}

/* ---------- Styles ---------- */

const styles = StyleSheet.create({
  // Identity
  identity: {
    alignItems: "center",
    marginBottom: 28,
  },
  identityIcon: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 3,
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primaryBg + "70",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  identityName: {
    fontFamily: "QuicksandBold",
    fontSize: 24,
    color: colors.text,
  },
  identityPhone: {
    fontFamily: "QuicksandSemibold",
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },

  // Section icon tints
  iconLavender: {
    backgroundColor: colors.lavenderBg + "90",
  },
  iconTurquoise: {
    backgroundColor: colors.turquoiseBg,
  },
  iconSky: {
    backgroundColor: colors.skyBg,
  },

  // Rows (match Settings screen)
  row: {
    minHeight: 68,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 15,
    fontFamily: "QuicksandBold",
    color: colors.text,
  },
  rowLabel: {
    flex: 1,
  },
  rowSubtitle: {
    fontSize: 12,
    fontFamily: "QuicksandSemibold",
    color: colors.textSecondary,
    marginTop: 4,
  },
  rowValue: {
    fontSize: 14,
    fontFamily: "QuicksandSemibold",
    color: colors.textSecondary,
    maxWidth: "50%",
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.lavenderBg + "90",
    justifyContent: "center",
    alignItems: "center",
  },
  rowIconTurquoise: {
    backgroundColor: colors.turquoiseBg,
  },
  rowIconOrange: {
    backgroundColor: colors.primaryBg + "70",
  },
  planPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primaryBg,
  },
  planPillText: {
    fontFamily: "QuicksandBold",
    fontSize: 11,
    color: colors.primaryDark,
  },
});
