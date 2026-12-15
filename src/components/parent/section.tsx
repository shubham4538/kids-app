import { Ionicons } from "@expo/vector-icons";
import { ReactNode } from "react";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

import { colors } from "@/theme/tokens";

type SectionProps = {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  iconStyle?: StyleProp<ViewStyle>;
  right?: ReactNode;
  // Render children directly instead of inside the bordered card
  bare?: boolean;
  children: ReactNode;
};

export default function Section({
  title,
  icon,
  iconColor = colors.primary,
  iconStyle,
  right,
  bare,
  children,
}: SectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={[styles.icon, iconStyle]}>
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {right}
      </View>
      {bare ? children : <Card>{children}</Card>}
    </View>
  );
}

export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 10,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.primaryBg + "50",
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    flex: 1,
    fontSize: 17,
    fontFamily: "QuicksandBold",
    color: colors.text,
  },
  card: {
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.border,
    overflow: "hidden",
  },
  separator: {
    height: 2,
    backgroundColor: colors.border,
  },
});
