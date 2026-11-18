import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { ButtonLongSecondary } from "@/components/ui/buttons/button-long";
import { BLOCK_MESSAGES } from "@/constants/subscriptions";
import { PlanBlock } from "@/services/subscription.service";
import {
  colors,
  fonts,
  fontSizes,
  radii,
  sizes,
  spacing,
} from "@/theme/tokens";
import ButtonPrimaryAnimated from "../ui/buttons/ButtonPrimaryAnimated";

const ICON_SIZE = 32;

// The message for a blocked feature, from BLOCK_MESSAGES
export function blockMessage(block: PlanBlock, limit?: number | null) {
  const text = (BLOCK_MESSAGES[block.feature] ?? BLOCK_MESSAGES.default)[
    block.reason
  ];
  return text.replace("{limit}", limit == null ? "" : String(limit));
}

type LockedViewProps = {
  block: PlanBlock;
  limit?: number | null;
  onClose?: () => void;
};

// Shown wherever a plan limit stops the child: explains why and links to Plans
export default function LockedView({ block, limit, onClose }: LockedViewProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.icon}>
        <FontAwesome6
          name={block.reason === "limit" ? "hourglass-half" : "crown"}
          size={ICON_SIZE}
          color={colors.stars}
          solid
        />
      </View>
      <Text style={styles.title}>
        {block.reason === "limit" ? "That's all for today!" : "Premium"}
      </Text>
      <Text style={styles.message}>{blockMessage(block, limit)}</Text>
      <View style={styles.actions}>
        <ButtonPrimaryAnimated
          title="See plans"
          onPress={() => router.push("/plans")}
        />
        {onClose && <ButtonLongSecondary title="Go back" onPress={onClose} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    padding: spacing["2xl"],
  },
  icon: {
    width: sizes.avatarLg,
    height: sizes.avatarLg,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.pill,
    backgroundColor: colors.goldMist,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSizes["2xl"],
    color: colors.text,
  },
  message: {
    fontFamily: fonts.medium,
    fontSize: fontSizes.md,
    color: colors.textMuted,
    textAlign: "center",
  },
  actions: {
    alignSelf: "stretch",
    gap: spacing.md,
    marginTop: spacing.md,
  },
});
