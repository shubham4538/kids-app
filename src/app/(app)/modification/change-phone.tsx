import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
} from "react-native";

import HeaderBack from "@/components/ui/header-back";
import { useColors } from "@/constants/colors";

export default function ChangePhoneScreen() {
  const colors = useColors();
  const styles = createStyles(colors);
  const queryClient = useQueryClient();
  const [phone, setPhone] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [token, setToken] = useState("");
  // const sendCode = () => {
  //   const formatted = formatPhone(phone);
  //   requestChange.mutate(formatted, { onSuccess: () => setSentTo(formatted) });
  // };
  // const verify = () =>
  //   verifyOtp.mutate(
  //     { phone: sentTo!, token, type: "phone_change" },
  //     {
  //       // A DB trigger copies the verified phone into profiles
  //       onSuccess: async () => {
  //         await queryClient.invalidateQueries({ queryKey: ["profile"] });
  //         router.back();
  //       },
  //     },
  //   );
  // const pending = requestChange.isPending || verifyOtp.isPending;
  // const error = requestChange.error ?? verifyOtp.error;
  const canSubmit = sentTo
    ? token.length === 6
    : phone.replace(/\D/g, "").length >= 10;
  return (
    <>
      <HeaderBack title="Change Phone" />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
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
            style={[styles.input, { letterSpacing: 8, textAlign: "center" }]}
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
        {/* {error && <Text style={styles.error}>{error.message}</Text>} */}
        {/* <TouchableOpacity
              style={[styles.button, !canSubmit && { opacity: 0.6 }]}
              onPress={sentTo ? verify : sendCode}
              disabled={!canSubmit || pending}
            >
              {pending ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.buttonText}>
                  {sentTo ? "Verify" : "Send OTP"}
                </Text>
              )}
            </TouchableOpacity> */}
        {sentTo && (
          <TouchableOpacity
            onPress={() => {
              setSentTo(null);
              setToken("");
            }}
          >
            <Text style={styles.footer}>
              Wrong number? <Text style={styles.link}>Change it</Text>
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </>
  );
}

const createStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    content: {
      flexGrow: 1,
      padding: 24,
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
    buttonText: {
      fontSize: 16,
      fontFamily: "QuicksandBold",
      color: "#fff",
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
