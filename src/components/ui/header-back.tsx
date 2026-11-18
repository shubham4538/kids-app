import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/constants/colors";
import { ReactNode } from "react";

export default function HeaderBack({
  title,
  JSX,
}: {
  title: string;
  JSX?: ReactNode;
}) {
  const colors = useColors();
  const styles = createStyles(colors);
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color={colors.secondary} />
        </Pressable>

        <Text style={styles.headerTitle}>{title}</Text>

        <View style={styles.jsx}>{JSX}</View>
      </View>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    container: {
      paddingTop: 36,
      backgroundColor: colors.background,
    },
    header: {
      height: 56,
      alignItems: "center",
      justifyContent: "center",
    },
    backButton: {
      padding: 4,
      position: "absolute",
      left: 16,
    },
    headerTitle: {
      fontFamily: "QuicksandBold",
      fontSize: 18,
      color: colors.secondary,
      textAlign: "center",
      includeFontPadding: false,
    },
    jsx: {
      position: "absolute",
      right: 0,
      padding: 20,
    },
  });
