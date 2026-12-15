import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import Avatar from "@/components/avatar";
import { useUser } from "@/hooks/use-user";
import { colors } from "@/theme/tokens";

export default function ProfileScreen() {
  const { data: user } = useUser();

  const joined = user?.created_at
    ? `JOINED ${new Date(user.created_at)
        .toLocaleDateString(undefined, { month: "short", year: "numeric" })
        .toUpperCase()}`
    : null;

  const meta = [user?.username, joined].filter(Boolean).join(" • ");

  return (
    <ScrollView style={styles.container}>
      {/* Top Banner with Edit/Settings icons */}
      <View style={styles.banner}>
        <View style={styles.bannerTopActions}>
          <Pressable
            style={styles.iconButton}
            onPress={() => router.push("/modification/edit-profile")}
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
          >
            <Ionicons name="create-outline" size={24} color={colors.white} />
          </Pressable>
          <Pressable
            style={styles.iconButton}
            onPress={() => router.push("/modification/settings")}
            accessibilityRole="button"
            accessibilityLabel="Open settings"
          >
            <Ionicons name="settings-outline" size={24} color={colors.white} />
          </Pressable>
        </View>

        <View style={styles.avatarContainer}>
          <View style={styles.avatarPlaceholder}>
            <Avatar uri={user?.avatar_url} size={84} />
          </View>
        </View>
      </View>

      {/* Profile Info Section */}
      <View style={styles.profileContent}>
        <Text style={styles.nameText}>{user?.full_name ?? "Friend"}</Text>
        {!!meta && <Text style={styles.handleText}>{meta}</Text>}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  banner: {
    backgroundColor: colors.primary,
    height: 180,
    paddingTop: 50,
    paddingHorizontal: 16,
    position: "relative",
  },
  bannerTopActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarContainer: {
    position: "absolute",
    bottom: -35,
    left: 20,
  },
  avatarPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.border,
    borderWidth: 4,
    borderColor: colors.white,
    justifyContent: "center",
    alignItems: "center",
  },
  profileContent: {
    paddingHorizontal: 20,
    paddingTop: 45,
    paddingBottom: 40,
  },
  nameText: {
    fontFamily: "QuicksandBold",
    fontSize: 24,
    color: colors.text,
  },
  handleText: {
    fontFamily: "QuicksandSemibold",
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
    letterSpacing: 0.5,
  },
});
