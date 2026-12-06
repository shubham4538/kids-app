import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useRef, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import SafeLayout from "@/components/layouts/safe-layout";
import ButtonPrimaryAnimated from "@/components/ui/buttons/ButtonPrimaryAnimated";
import { kidsKey } from "@/hooks/use-kids";
import { supabase } from "@/lib/supabase";
import { sendOtp, verifyOtp } from "@/services/auth-service";
import { fetchKids } from "@/services/kids-serivice";
import { colors } from "@/theme/tokens";
import { useQueryClient } from "@tanstack/react-query";

export default function AuthLayout({
  isSignUp = false,
}: {
  isSignUp?: boolean;
}) {
  const [name, setName] = useState("");
  const nameRef = useRef<TextInput>(null);
  const [mobile, setMobile] = useState("");
  const mobileRef = useRef<TextInput>(null);
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const qc = useQueryClient();

  const isMobileValid = mobile.length === 10;
  const isOtpValid = otp.length === 6;

  const changeNumber = () => {
    setOtpSent(false);
    setOtp("");
    mobileRef.current?.focus(); //check
  };

  const handleSendOtp = async () => {
    if (!isMobileValid) return;
    setLoading(true);
    setError(null);
    try {
      await sendOtp(mobile, isSignUp, name);
      setOtpSent(true);
    } catch (err) {
      console.log(err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not send the OTP. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitOtp = async () => {
    if (isSignUp) {
      if (!name) {
        nameRef.current?.focus();
        setError("Enter Full Name");
        return;
      }
    }

    if (!isOtpValid) return;

    setLoading(true);
    setError(null);
    try {
      await verifyOtp(mobile, otp);
      await supabase.rpc("clear_active_kid");
      await qc.fetchQuery({ queryKey: kidsKey, queryFn: fetchKids }); // load the fresh list now      qc.removeQueries({ queryKey: kidsKey });
      router.replace("/(app)/(tabs)");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "That code did not work. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeLayout>
      {/* Top Bar with Close and Sign Up */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.closeButton}
        >
          <ArrowLeft size={26} strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>{isSignUp ? "Sign Up" : "Log in"}</Text>

        {/* Name */}
        {isSignUp && (
          <View style={styles.container}>
            <View style={styles.headerRow}>
              <Text style={styles.labelText}>{"Name"}</Text>
            </View>

            {/* Input Field using your specified styles */}
            <TextInput
              ref={nameRef}
              style={styles.input}
              placeholder="eg: John Doe"
              placeholderTextColor={colors.textSecondary}
              value={name}
              onChangeText={setName}
            />
          </View>
        )}

        {/* phone */}
        <View style={styles.container}>
          <View style={styles.headerRow}>
            <Text style={styles.labelText}>{"Mobile"}</Text>
          </View>

          {/* Input Field using your specified styles */}
          <TextInput
            ref={mobileRef}
            style={[styles.input, otpSent && styles.disabled]}
            editable={!otpSent}
            placeholder="eg: 9876543211"
            placeholderTextColor={colors.textSecondary}
            value={mobile}
            onChangeText={setMobile}
            keyboardType="phone-pad"
          />
        </View>

        {otpSent && (
          <View style={styles.container}>
            <View style={styles.headerRow}>
              <Text style={styles.labelText}>{"Enter OTP"}</Text>
              <Text style={styles.subText} onPress={changeNumber}>
                {"Change Number"}
              </Text>
            </View>

            {/* Input Field using your specified styles */}
            <TextInput
              style={styles.input}
              placeholder="XXXXXX"
              placeholderTextColor={colors.textSecondary}
              value={otp}
              onChangeText={setOtp}
              keyboardType="number-pad"
            />
          </View>
        )}

        {error && <Text style={styles.error}>{error}</Text>}

        <View style={styles.buttonSpacer}>
          {!otpSent ? (
            <ButtonPrimaryAnimated
              title={loading ? "SENDING..." : "SEND OTP"}
              onPress={handleSendOtp}
              disabled={!isMobileValid || loading}
            />
          ) : (
            <ButtonPrimaryAnimated
              title={loading ? "VERIFYING..." : "SUBMIT"}
              onPress={handleSubmitOtp}
              disabled={!isOtpValid || loading}
            />
          )}
        </View>

        {/* OR Divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OR</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Footer Policy */}
        <Text style={styles.footer}>
          By signing in, you agree to our <Text style={styles.link}>Terms</Text>{" "}
          and <Text style={styles.link}>Privacy Policy</Text>.
        </Text>
      </View>
    </SafeLayout>
  );
}

const styles = StyleSheet.create({
  topBar: {
    alignItems: "flex-start",
    marginBottom: 20,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    width: "100%",
    alignSelf: "center",
  },
  title: {
    fontSize: 28,
    fontFamily: "QuicksandBold",
    color: colors.text,
    textAlign: "center",
    marginBottom: 24,
  },
  container: {
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  labelText: {
    fontFamily: "QuicksandSemibold",
    fontSize: 16,
    color: colors.text,
  },
  subText: {
    fontFamily: "QuicksandMedium",
    fontSize: 14,
    color: colors.primary,
  },
  input: {
    height: 50,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surface,
    fontFamily: "QuicksandMedium",
  },
  disabled: {
    color: colors.textSecondary,
  },
  error: {
    color: colors.error,
    fontFamily: "QuicksandMedium",
    fontSize: 14,
    marginBottom: 8,
    textAlign: "center",
  },
  buttonSpacer: {
    marginTop: 4,
    marginBottom: 16,
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    marginHorizontal: 12,
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "bold",
  },
  socialContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  socialButtonWrapper: {
    flex: 1,
  },
  socialButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    height: 48,
  },
  footer: {
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  link: {
    color: colors.textSecondary,
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
});
