import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { colors, fonts, fontSizes, spacing } from "@/theme/tokens";
import ButtonPrimaryAnimated from "../ui/buttons/ButtonPrimaryAnimated";

type StateViewProps =
  | { kind: "loading" }
  | { kind: "error"; message?: string; onRetry: () => void }
  | {
      kind: "empty";
      title: string;
      message?: string;
      action?: { label: string; onPress: () => void };
    };

// Loading / error / empty placeholder shared by every data-driven screen
export default function StateView(props: StateViewProps) {
  if (props.kind === "loading") {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  const title = props.kind === "error" ? "Something went wrong" : props.title;
  const message =
    props.kind === "error"
      ? (props.message ?? "Check your internet connection and try again.")
      : props.message;
  const action =
    props.kind === "error"
      ? { label: "Try again", onPress: props.onRetry }
      : props.action;

  return (
    <View style={styles.center}>
      <Text style={styles.title}>{title}</Text>
      {message && <Text style={styles.message}>{message}</Text>}
      {action && (
        <ButtonPrimaryAnimated
          title={action.label}
          onPress={action.onPress}
          // style={{
          //   alignSelf: "stretch",
          //   backgroundColor: colors.accent,
          //   borderColor: colors.accentDark,
          // }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    padding: spacing["3xl"],
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.xl,
    color: colors.text,
    textAlign: "center",
  },
  message: {
    fontFamily: fonts.medium,
    fontSize: fontSizes.md,
    color: colors.textMuted,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
});
