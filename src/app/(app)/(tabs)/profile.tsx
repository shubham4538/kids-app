import {
  FontAwesome6,
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import { router } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import Avatar from "@/components/avatar";
import { useColors } from "@/constants/colors";
import { useUser } from "@/hooks/use-user";
import { feedback } from "@/lib/feedback";

export default function ProfileScreen() {
  const { data: user } = useUser();

  const colors = useColors();
  const styles = createStyles(colors);

  return (
    <ScrollView style={styles.container}>
      {/* Top Green Banner with Settings/Share icons */}
      <View style={styles.banner}>
        <View style={styles.bannerTopActions}>
          <Pressable
            style={styles.iconButton}
            onPress={() => router.push("/modification/edit-profile")}
          >
            <Ionicons name="share-outline" size={26} color="#FFFFFF" />
          </Pressable>
          <Pressable
            style={styles.iconButton}
            onPress={() => router.push("/modification/settings")}
          >
            <Ionicons name="settings-outline" size={26} color="#FFFFFF" />
          </Pressable>
        </View>

        <View style={styles.avatarContainer}>
          <View style={styles.avatarPlaceholder}>
            {/* Replace with your Image / Avatar Component */}
            <Avatar uri={user?.avatar_url} size={84} />
          </View>
        </View>
      </View>

      {/* Profile Info Section */}
      <View style={styles.profileContent}>
        <Text style={styles.nameText}>{user?.full_name}</Text>
        <Text style={styles.handleText}>
          {user?.username ?? "@USERNAME"} • JOINED NOV 2026
        </Text>

        {/* Courses & Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <View style={styles.flagsRow}>
              <Text style={styles.flag}>🇫🇷</Text>
              <Text style={styles.flag}>🇪🇸</Text>
            </View>
            <Text style={styles.statLabel}>Courses</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Text style={styles.statNumber}>326</Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Text style={styles.statNumber}>223</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
        </View>

        {/* Add Friends Button */}
        <TouchableOpacity style={styles.addFriendsButton} activeOpacity={0.8}>
          <Ionicons name="person-add-outline" size={18} color="#3B82F6" />
          <Text style={styles.addFriendsText}>ADD FRIENDS</Text>
        </TouchableOpacity>
        {/* Overview Section */}
        <Text style={styles.sectionTitle}>OVERVIEW</Text>
        <View style={styles.overviewGrid}>
          <View style={styles.overviewCard}>
            <View style={styles.overviewCardHeader}>
              <MaterialCommunityIcons name="fire" size={24} color="#FF9600" />
              <Text style={styles.overviewCardValue}>123</Text>
            </View>
            <Text style={styles.overviewCardLabel}>days</Text>
          </View>

          <View style={styles.overviewCard}>
            <View style={styles.overviewCardHeader}>
              <Text style={styles.flag}>🇫🇷</Text>
              <Text style={styles.overviewCardValue}>56</Text>
            </View>
            <Text style={styles.overviewCardLabel}>French Score</Text>
          </View>

          <View style={styles.overviewCard}>
            <View style={styles.overviewCardHeader}>
              <MaterialCommunityIcons name="shield" size={24} color="#1CB0F6" />
              <Text style={styles.overviewCardValue}>Sapphire</Text>
            </View>
            <Text style={styles.overviewCardLabel}>League</Text>
          </View>

          <View style={styles.overviewCard}>
            <View style={styles.overviewCardHeader}>
              <Ionicons name="flash" size={24} color="#FFC800" />
              <Text style={styles.overviewCardValue}>1200</Text>
            </View>
            <Text style={styles.overviewCardLabel}>XP</Text>
          </View>
        </View>

        {/* Friend Streaks Section */}
        <Text style={styles.sectionTitle}>FRIEND STREAKS</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.streaksContainer}
        >
          {[
            { name: "User 1", streak: 43, color: "#FF9600" },
            { name: "User 2", streak: 38, color: "#FF9600" },
            { name: "User 3", streak: 16, color: "#FF9600" },
            { name: "User 4", streak: 12, color: "#AFAFAF" },
          ].map((friend, index) => (
            <View key={index} style={styles.streakAvatarCard}>
              <View style={styles.friendAvatarPlaceholder}>
                <Text>👤</Text>
              </View>
              <View style={styles.streakBadge}>
                <Ionicons name="flame" size={12} color="#FF9600" />
                <Text style={styles.streakCount}>{friend.streak}</Text>
              </View>
            </View>
          ))}

          {/* Add Streak / Plus Button */}
          <TouchableOpacity style={styles.addStreakButton}>
            <Ionicons name="add" size={24} color="#AFAFAF" />
          </TouchableOpacity>
        </ScrollView>

        <Pressable
          style={styles.settingsButton}
          onPress={() => {
            feedback.tap();
            router.push("/modification/plans");
          }}
        >
          <FontAwesome6 name="crown" size={16} color={colors.lavender} />
          <Text style={styles.settingsText}>My plan</Text>
        </Pressable>

        <Pressable
          style={styles.settingsButton}
          onPress={() => {
            feedback.tap();
            router.push("/modification/parent");
          }}
        >
          <FontAwesome6 name="user-shield" size={16} color={colors.lavender} />
          <Text style={styles.settingsText}>Parent area</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background || "#FFFFFF",
    },
    banner: {
      backgroundColor: colors.primary || "#58CC02",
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
      backgroundColor: "#E5E5E5",
      borderWidth: 4,
      borderColor: "#FFFFFF",
      justifyContent: "center",
      alignItems: "center",
    },
    avatarEmoji: {
      fontSize: 40,
    },
    profileContent: {
      paddingHorizontal: 20,
      paddingTop: 45,
      paddingBottom: 40,
    },
    nameText: {
      fontFamily: "QuicksandBold",
      fontSize: 24,
      color: colors.text || "#3C3C3C",
    },
    handleText: {
      fontFamily: "QuicksandSemibold",
      fontSize: 12,
      color: "#777777",
      marginTop: 2,
      letterSpacing: 0.5,
    },
    statsRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 16,
      marginBottom: 20,
    },
    statItem: {
      marginRight: 16,
    },
    flagsRow: {
      flexDirection: "row",
      gap: 4,
      alignItems: "center",
      height: 24,
    },
    flag: {
      fontSize: 16,
    },
    statNumber: {
      fontFamily: "QuicksandBold",
      fontSize: 16,
      color: colors.text || "#3C3C3C",
    },
    statLabel: {
      fontFamily: "QuicksandRegular",
      fontSize: 12,
      color: "#777777",
      marginTop: 2,
    },
    statDivider: {
      width: 1,
      height: 24,
      backgroundColor: "#E5E5E5",
      marginRight: 16,
    },
    addFriendsButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: "#E5E5E5",
      borderRadius: 16,
      paddingVertical: 12,
      gap: 8,
      marginBottom: 28,
    },
    addFriendsText: {
      fontFamily: "QuicksandBold",
      fontSize: 14,
      color: "#3B82F6",
      letterSpacing: 0.5,
    },
    sectionTitle: {
      fontFamily: "QuicksandBold",
      fontSize: 13,
      color: "#777777",
      letterSpacing: 1,
      marginBottom: 12,
    },
    overviewGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
      marginBottom: 28,
    },
    overviewCard: {
      width: "48%",
      borderWidth: 2,
      borderColor: "#E5E5E5",
      borderRadius: 16,
      padding: 14,
    },
    overviewCardHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 4,
    },
    overviewCardValue: {
      fontFamily: "QuicksandBold",
      fontSize: 16,
      color: colors.text || "#3C3C3C",
    },
    overviewCardLabel: {
      fontFamily: "QuicksandRegular",
      fontSize: 12,
      color: "#777777",
    },
    streaksContainer: {
      flexDirection: "row",
      gap: 12,
      alignItems: "center",
    },
    streakAvatarCard: {
      alignItems: "center",
    },
    friendAvatarPlaceholder: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: "#F1F5F9",
      borderWidth: 2,
      borderColor: "#E5E5E5",
      justifyContent: "center",
      alignItems: "center",
    },
    streakBadge: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#FFFBEB",
      borderWidth: 1,
      borderColor: "#FDE68A",
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 10,
      marginTop: -10,
      gap: 2,
    },
    streakCount: {
      fontFamily: "QuicksandBold",
      fontSize: 10,
      color: "#D97706",
    },
    addStreakButton: {
      width: 56,
      height: 56,
      borderRadius: 28,
      borderWidth: 2,
      borderColor: "#E5E5E5",
      borderStyle: "dashed",
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "#FAFAFA",
    },
    settingsButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      height: 54,
      borderRadius: 16,
      borderWidth: 2,
      borderColor: colors.purpleOutline,
      backgroundColor: colors.purpleTint,
    },

    settingsText: {
      fontSize: 20,
      fontWeight: "900",
      color: colors.purple,
    },
  });
