import * as LocalAuthentication from "expo-local-authentication";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import SafeLayout from "@/components/layouts/safe-layout";
import StateView from "@/components/layouts/state-view";
import HeaderBack from "@/components/ui/header-back";
import { checkPin, setPin } from "@/services/parent-service";
import { colors, fonts, fontSizes } from "@/theme/tokens";
import { useParentLock } from "@/utils/parent-lock-state";

export default function ParentLockScreen() {
  const { unlock, setDeviceMode } = useParentLock();
  const [hasPin, setHasPin] = useState<boolean | null>(null);
  const [first, setFirst] = useState<string | null>(null); // the new PIN, while confirming
  const [value, setValue] = useState("");
  const [message, setMessage] = useState("");

  const biometric = async () => {
    const has = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    if (!has || !enrolled) return; // fall back to the PIN
    const r = await LocalAuthentication.authenticateAsync({
      promptMessage: "Open the parent area",
      fallbackLabel: "Use PIN",
      disableDeviceFallback: true, // don't accept the phone's passcode, a child may know it
    });
    if (r.success) open();
  };

  useEffect(() => {
    if (hasPin) biometric();
  }, [hasPin]); // prompt on arrival, PIN stays below as a fallback

  useEffect(() => {
    checkPin()
      .then((r) => setHasPin(r.hasPin))
      .catch(() => setHasPin(true));
  }, []);

  const open = () => {
    unlock();
    router.replace("/(parent)/(tabs)");
  };

  const submit = async (pin: string) => {
    setValue("");
    try {
      if (hasPin) {
        const r = await checkPin(pin);
        if (r.ok) return open();
        setMessage(
          r.locked ? "Too many tries. Wait 5 minutes." : "Wrong PIN, try again",
        );
      } else if (!first) {
        setFirst(pin);
        setMessage("");
      } else if (first === pin) {
        await setPin(pin);
        Alert.alert(
          "Parent phone?",
          "Open the parent area first on this phone?",
          [
            { text: "No", onPress: open },
            {
              text: "Yes",
              onPress: () => {
                setDeviceMode("parent");
                open();
              },
            },
          ],
        );
        open();
      } else {
        setFirst(null);
        setMessage("The PINs didn't match. Start again.");
      }
    } catch {
      setMessage("Something went wrong. Try again.");
    }
  };

  if (hasPin === null) return <StateView kind="loading" />;

  const title = hasPin
    ? "Enter parent PIN"
    : first
      ? "Confirm your PIN"
      : "Create a parent PIN";

  return (
    <>
      <HeaderBack title="Parent area" />
      <SafeLayout>
        <View style={styles.content}>
          <Text style={styles.title}>{title}</Text>
          <TextInput
            style={styles.input}
            value={value}
            onChangeText={(v) => {
              const d = v.replace(/\D/g, "").slice(0, 4);
              setValue(d);
              if (d.length === 4) submit(d);
            }}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
            autoFocus
            textAlign="center"
          />
          {!!message && <Text style={styles.error}>{message}</Text>}
        </View>

        <TouchableOpacity onPress={biometric}>
          <Text>Use Biometric</Text>
        </TouchableOpacity>
      </SafeLayout>
    </>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, alignItems: "center", gap: 16 },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.xl,
    color: colors.ink900,
  },
  input: {
    width: 160,
    height: 60,
    borderWidth: 2,
    borderColor: colors.gray100,
    borderRadius: 14,
    fontFamily: fonts.bold,
    fontSize: 28,
    letterSpacing: 12,
    color: colors.ink900,
    backgroundColor: colors.paper,
  },
  error: { fontFamily: fonts.medium, color: colors.red, textAlign: "center" },
});
