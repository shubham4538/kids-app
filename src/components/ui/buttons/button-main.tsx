import { BaseButtonProps } from "@/lib/types/button";
import { colors, fonts } from "@/theme/tokens";
import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export function ButtonPrimarySimple({
  title = "GET STARTED",
  onPress = () => router.push("/(auth)/login"),
  disabled = false,
}: BaseButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.container,
        {
          height: 52,
          backgroundColor: disabled ? "#e7e7e7" : colors.primary,
        },
      ]}
    >
      <Text
        style={[styles.buttonText, { color: disabled ? "#aaa" : colors.white }]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export function ButtonSecondary({
  title = "Already have an Account?",
  onPress,
}: BaseButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.6}
      onPress={onPress}
      style={[styles.container, styles.secondary]}
    >
      <Text style={[styles.buttonText, { color: colors.secondary }]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

type Props = {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
};

export default function ButtonSmall({ title, onPress, disabled }: Props) {
  return (
    <TouchableOpacity disabled={disabled} onPress={onPress} activeOpacity={0.6}>
      <View style={styles.button}>
        <Text style={styles.text}>{title}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.primary + "90",
    backgroundColor: colors.primaryBg + "20",
  },
  text: {
    fontSize: 13,
    fontFamily: fonts.bold,
    color: colors.primary,
    letterSpacing: 0.8,
  },
  buttonText: {
    fontSize: 16,
    fontFamily: "QuicksandBold",
  },
  container: {
    width: "100%",
    borderRadius: 14,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  secondary: {
    height: 52,
    borderWidth: 2,
    backgroundColor: colors.secondaryBg,
    borderColor: colors.secondaryBorder,
  },
});
