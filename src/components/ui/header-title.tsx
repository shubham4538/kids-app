import { fonts, fontSizes } from "@/theme/tokens";
import { ReactNode } from "react";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

type HeaderProps = {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export default function HeaderTitle({
  title,
  subtitle,
  right,
  style,
}: HeaderProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.textWrap}>
        <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    // marginBottom: 20,
  },
  textWrap: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: fontSizes["3xl"],
    fontFamily: fonts.bold,
    color: "#1F2937",
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    fontFamily: fonts.medium,
    color: "#6B7280",
  },
  right: {
    alignItems: "center",
    justifyContent: "center",
  },
});
