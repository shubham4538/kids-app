import { useColors } from "@/constants/colors";
import { BaseButtonProps } from "@/lib/types/button";
import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

export function ButtonPrimarySimple({
  title = "GET STARTED",
  onPress = () => router.push("/(auth)/login"),
  disabled = false,
}: BaseButtonProps) {
  const colors = useColors();
  const styles = createStyles(colors);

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
  const colors = useColors();
  const styles = createStyles(colors);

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

const createStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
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
