import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Trash2 } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

import SafeLayoutScroll from "@/components/layouts/safe-layout-scroll";
import Section, { Separator } from "@/components/parent/section";
import LogOutButton from "@/components/ui/buttons/button-logout";
import { PRIVACY_POLICY_URL, TERMS_OF_SERVICE_URL } from "@/constants/legal";
import { CURRENT_PLAN_ID, DUMMY_PLANS } from "@/constants/subscriptions";
import { useAuth } from "@/context/auth-context";
import { useActiveKid, useExitParentArea } from "@/hooks/use-parent";
import { feedback } from "@/lib/feedback";
import { requestAccountDeletion } from "@/services/parent-service";
import { colors } from "@/theme/tokens";
import { useParentLock } from "@/utils/parent-lock-state";

export default function ParentProfileScreen() {
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const { deviceMode, setDeviceMode } = useParentLock();
  const { list } = useActiveKid();
  const { exit, isParentPhone } = useExitParentArea();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");

  const deleteMutation = useMutation({
    mutationFn: requestAccountDeletion,
    onSuccess: () => {
      setDeleteOpen(false);
      setPin("");
      setPinError("");
      queryClient.clear();
      Toast.show({
        type: "info",
        text1: "Deletion scheduled",
        text2: "Sign back in within 30 days to cancel.",
      });
    },
    onError: (err: Error) => {
      feedback.wrong();
      if (/INVALID_PIN/i.test(err.message)) {
        setPinError("Incorrect PIN. Please try again.");
        setPin("");
      } else {
        setPinError(err.message);
      }
    },
  });

  const openDeleteModal = () => {
    feedback.tap();
    setPin("");
    setPinError("");
    setDeleteOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleteMutation.isPending) return;
    setDeleteOpen(false);
    setPin("");
    setPinError("");
  };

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

      {/* Legal */}
      <Section
        title="Legal"
        icon="document-text"
        iconColor={colors.lavenderDark}
        iconStyle={styles.iconLavender}
      >
        <TouchableOpacity
          style={styles.row}
          activeOpacity={0.7}
          onPress={() => {
            feedback.tap();
            WebBrowser.openBrowserAsync(PRIVACY_POLICY_URL);
          }}
        >
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Privacy Policy</Text>
            <Text style={styles.rowSubtitle}>
              How we protect your family's data
            </Text>
          </View>
          <Ionicons
            name="open-outline"
            size={18}
            color={colors.textSecondary}
          />
        </TouchableOpacity>
        <Separator />
        <TouchableOpacity
          style={styles.row}
          activeOpacity={0.7}
          onPress={() => {
            feedback.tap();
            WebBrowser.openBrowserAsync(TERMS_OF_SERVICE_URL);
          }}
        >
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Terms of Service</Text>
            <Text style={styles.rowSubtitle}>
              Rules and guidelines for using Lumio
            </Text>
          </View>
          <Ionicons
            name="open-outline"
            size={18}
            color={colors.textSecondary}
          />
        </TouchableOpacity>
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

      <TouchableOpacity
        style={styles.deleteButton}
        activeOpacity={0.8}
        onPress={openDeleteModal}
      >
        <Trash2 size={20} strokeWidth={2.25} color={colors.error} />
        <Text style={styles.deleteText}>Delete Account</Text>
      </TouchableOpacity>

      <LogOutButton />

      {/* PIN-only confirmation modal (no fingerprint) */}
      <Modal
        visible={deleteOpen}
        transparent
        animationType="fade"
        onRequestClose={closeDeleteModal}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Delete account?</Text>
            <Text style={styles.modalBody}>
              Your account and all child profiles will be permanently deleted in
              30 days. Signing back in before then cancels deletion. Enter your
              parent PIN to confirm.
            </Text>

            <TextInput
              style={styles.pinInput}
              placeholder="••••"
              placeholderTextColor={colors.textSecondary}
              value={pin}
              onChangeText={(t) => {
                setPin(t.replace(/\D/g, "").slice(0, 4));
                if (pinError) setPinError("");
              }}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={4}
              autoFocus
            />

            {!!pinError && <Text style={styles.pinError}>{pinError}</Text>}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={closeDeleteModal}
                disabled={deleteMutation.isPending}
                activeOpacity={0.7}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalConfirmBtn,
                  (pin.length < 4 || deleteMutation.isPending) &&
                    styles.deleteDisabled,
                ]}
                onPress={() => deleteMutation.mutate(pin)}
                disabled={pin.length < 4 || deleteMutation.isPending}
                activeOpacity={0.8}
              >
                {deleteMutation.isPending ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalConfirmText}>Delete</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  deleteButton: {
    height: 50,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.errorBorder,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 8,
  },
  deleteDisabled: {
    opacity: 0.6,
  },
  deleteText: {
    fontSize: 16,
    fontFamily: "QuicksandBold",
    color: colors.error,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
    gap: 12,
  },
  modalTitle: {
    fontFamily: "QuicksandBold",
    fontSize: 20,
    color: colors.text,
    textAlign: "center",
  },
  modalBody: {
    fontFamily: "QuicksandMedium",
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: "center",
  },
  pinInput: {
    height: 54,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 14,
    fontSize: 24,
    fontFamily: "QuicksandBold",
    color: colors.text,
    textAlign: "center",
    letterSpacing: 12,
    backgroundColor: colors.surface,
    marginTop: 4,
  },
  pinError: {
    fontFamily: "QuicksandSemibold",
    fontSize: 13,
    color: colors.error,
    textAlign: "center",
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  modalCancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  modalCancelText: {
    fontFamily: "QuicksandBold",
    fontSize: 15,
    color: colors.text,
  },
  modalConfirmBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.error,
    alignItems: "center",
    justifyContent: "center",
  },
  modalConfirmText: {
    fontFamily: "QuicksandBold",
    fontSize: 15,
    color: "#FFFFFF",
  },
});
