import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import SafeLayoutScroll from "@/components/layouts/safe-layout-scroll";
import HeaderBack from "@/components/ui/header-back";
import { feedback } from "@/lib/feedback";
import { requestPhoneChange, verifyPhoneChange } from "@/services/auth-service";
import { colors } from "@/theme/tokens";

function formatPhone(raw: string) {
  const trimmed = raw.trim();
  if (trimmed.startsWith("+")) return `+${trimmed.replace(/\D/g, "")}`;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length === 10 ? `+91${digits}` : `+${digits}`;
}

export default function ParentChangePhoneScreen() {
  const [phone, setPhone] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [token, setToken] = useState("");

  const sendMutation = useMutation({
    mutationFn: requestPhoneChange,
    onSuccess: (_data, formatted) => {
      feedback.tap();
      setSentTo(formatted);
    },
    onError: () => feedback.wrong(),
  });

  const verifyMutation = useMutation({
    mutationFn: ({ nextPhone, otp }: { nextPhone: string; otp: string }) =>
      verifyPhoneChange(nextPhone, otp),
    onSuccess: () => {
      feedback.correct();
      router.back();
    },
    onError: () => feedback.wrong(),
  });

  const pending = sendMutation.isPending || verifyMutation.isPending;
  const error = sendMutation.error ?? verifyMutation.error;
  const canSubmit = sentTo
    ? token.length === 6
    : phone.replace(/\D/g, "").length >= 10;

  const handleSubmit = () => {
    if (!canSubmit || pending) return;
    if (sentTo) {
      verifyMutation.mutate({ nextPhone: sentTo, otp: token });
    } else {
      sendMutation.mutate(formatPhone(phone));
    }
  };

  return (
    <>
      <HeaderBack title="Change Phone" />
      <SafeLayoutScroll keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <Text style={styles.title}>
            {sentTo ? "Enter OTP" : "Change phone"}
          </Text>
          <Text style={styles.subtitle}>
            {sentTo
              ? `We sent a 6-digit code to ${sentTo}`
              : "We'll send a code to your new number to confirm it."}
          </Text>

          {sentTo ? (
            <TextInput
              key="otp"
              style={[styles.input, styles.otpInput]}
              placeholder="------"
              placeholderTextColor={colors.textSecondary}
              value={token}
              onChangeText={setToken}
              keyboardType="number-pad"
              autoComplete="sms-otp"
              maxLength={6}
              autoFocus
            />
          ) : (
            <TextInput
              key="phone"
              style={styles.input}
              placeholder="New phone number"
              placeholderTextColor={colors.textSecondary}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              autoComplete="tel"
              autoFocus
            />
          )}

          {error && <Text style={styles.error}>{error.message}</Text>}

          <TouchableOpacity
            style={[
              styles.button,
              (!canSubmit || pending) && styles.buttonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!canSubmit || pending}
            activeOpacity={0.8}
          >
            {pending ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                {sentTo ? "Verify" : "Send OTP"}
              </Text>
            )}
          </TouchableOpacity>

          {sentTo && (
            <TouchableOpacity
              onPress={() => {
                feedback.tap();
                sendMutation.reset();
                verifyMutation.reset();
                setSentTo(null);
                setToken("");
              }}
            >
              <Text style={styles.footer}>
                Wrong number? <Text style={styles.link}>Change it</Text>
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeLayoutScroll>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
  },
  title: {
    fontSize: 26,
    fontFamily: "QuicksandBold",
    color: colors.text,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: "QuicksandMedium",
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: 8,
  },
  input: {
    height: 56,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 18,
    fontFamily: "QuicksandSemibold",
    color: colors.text,
    backgroundColor: colors.surface,
  },
  otpInput: {
    letterSpacing: 8,
    textAlign: "center",
  },
  error: {
    fontSize: 14,
    fontFamily: "QuicksandMedium",
    color: "#E5484D",
    textAlign: "center",
  },
  button: {
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    fontFamily: "QuicksandBold",
    color: "#FFFFFF",
  },
  footer: {
    fontSize: 14,
    fontFamily: "QuicksandMedium",
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
  },
  link: {
    fontFamily: "QuicksandBold",
    color: colors.primary,
  },
});
