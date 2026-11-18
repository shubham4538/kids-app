import { useState } from "react";
import { Modal, StyleSheet, Text, TextInput, View } from "react-native";

import { PARENT_GATE_RANGE } from "@/constants/subscriptions";
import { feedback } from "@/lib/feedback";
import {
  borders,
  colors,
  fonts,
  fontSizes,
  radii,
  sizes,
  spacing,
} from "@/theme/tokens";
import ButtonPrimaryAnimated from "../ui/buttons/ButtonPrimaryAnimated";
import { ButtonSecondary } from "../ui/buttons/button-main";

const randomFactor = () =>
  PARENT_GATE_RANGE.min +
  Math.floor(
    Math.random() * (PARENT_GATE_RANGE.max - PARENT_GATE_RANGE.min + 1),
  );

type ParentGateProps = {
  visible: boolean;
  onPass: () => void;
  onCancel: () => void;
};

// Google Play (Families) requires an adult check before anything about
// buying. A multiplication a young child can't easily answer.
export default function ParentGate({
  visible,
  onPass,
  onCancel,
}: ParentGateProps) {
  const [sum, setSum] = useState(() => [randomFactor(), randomFactor()]);
  const [answer, setAnswer] = useState("");
  const [wrong, setWrong] = useState(false);

  const reset = () => {
    setSum([randomFactor(), randomFactor()]);
    setAnswer("");
  };

  const check = () => {
    if (Number(answer) === sum[0] * sum[1]) {
      reset();
      setWrong(false);
      onPass();
      return;
    }
    feedback.error();
    setWrong(true);
    reset();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Ask a grown-up</Text>
          <Text style={styles.text}>Grown-ups only. What is</Text>
          <Text style={styles.sum}>
            {sum[0]} × {sum[1]} ?
          </Text>
          <TextInput
            style={styles.input}
            value={answer}
            onChangeText={setAnswer}
            keyboardType="number-pad"
            maxLength={4}
            autoFocus
            accessibilityLabel="Answer"
          />
          {wrong && (
            <Text style={styles.wrong}>{"Not quite. Here's a new one."}</Text>
          )}
          <ButtonPrimaryAnimated
            title="Continue"
            onPress={check}
            disabled={!answer}
          />
          <ButtonSecondary
            title="Cancel"
            onPress={() => {
              setWrong(false);
              reset();
              onCancel();
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    padding: spacing["2xl"],
    backgroundColor: colors.overlay,
  },
  sheet: {
    gap: spacing.md,
    padding: spacing["2xl"],
    borderRadius: radii["3xl"],
    backgroundColor: colors.surface,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSizes["2xl"],
    color: colors.text,
    textAlign: "center",
  },
  text: {
    fontFamily: fonts.medium,
    fontSize: fontSizes.md,
    color: colors.textMuted,
    textAlign: "center",
  },
  sum: {
    fontFamily: fonts.bold,
    fontSize: fontSizes["4xl"],
    color: colors.accent,
    textAlign: "center",
  },
  input: {
    height: sizes.option,
    borderRadius: radii.lg,
    borderWidth: borders.thin,
    borderColor: colors.borderStrong,
    fontFamily: fonts.bold,
    fontSize: fontSizes["2xl"],
    color: colors.text,
    textAlign: "center",
  },
  wrong: {
    fontFamily: fonts.semibold,
    fontSize: fontSizes.sm,
    color: colors.danger,
    textAlign: "center",
  },
});
