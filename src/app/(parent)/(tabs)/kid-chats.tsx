import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Avatar from "@/components/avatar";
import ChatThread from "@/components/chat/chat-thread";
import StateView from "@/components/layouts/state-view";
import { KID_CHAT_SAMPLE } from "@/constants/chat";
import { useActiveKid, useParentSwitchKid } from "@/hooks/use-parent";
import { colors } from "@/theme/tokens";

// Read-only view of the active child's conversations with Chat Buddy
export default function KidChatsScreen() {
  const { list, activeId, activeKid, isLoading } = useActiveKid();
  const switchKid = useParentSwitchKid();

  if (isLoading) return <StateView kind="loading" />;

  // TODO: fetch the active child's chat history once the chatbot backend
  // stores conversations
  const messages = activeKid ? KID_CHAT_SAMPLE : [];

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerAvatar}>
          <Ionicons name="chatbubbles" size={22} color={colors.primary} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Kids' chats</Text>
          <Text style={styles.headerSubtitle}>
            See what your child talks about with Chat Buddy
          </Text>
        </View>
      </View>

      {/* Child picker */}
      {list.length > 1 && (
        <ScrollView
          horizontal
          style={styles.kidsScroll}
          contentContainerStyle={styles.kids}
          showsHorizontalScrollIndicator={false}
        >
          {list.map((kid) => {
            const active = kid.id === activeId;
            const switching =
              switchKid.isPending && switchKid.variables === kid.id;
            return (
              <Pressable
                key={kid.id}
                style={[styles.kidChip, active && styles.kidChipActive]}
                onPress={() => !active && switchKid.mutate(kid.id)}
                disabled={switchKid.isPending}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                {switching ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Avatar uri={kid.avatar_url} size={26} />
                )}
                <Text
                  style={[styles.kidChipText, active && styles.kidChipTextActive]}
                  numberOfLines={1}
                >
                  {kid.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {!activeKid ? (
        <StateView
          kind="empty"
          title="No child selected"
          message="Pick a child on the Home tab to see their chats."
        />
      ) : messages.length === 0 ? (
        <StateView
          kind="empty"
          title="No chats yet"
          message={`${activeKid.name} hasn't chatted with Chat Buddy yet.`}
        />
      ) : (
        <ChatThread
          messages={messages}
          footer={
            <View style={styles.readOnly}>
              <Ionicons name="eye-outline" size={18} color={colors.lavenderDark} />
              <Text style={styles.readOnlyText}>
                Read only. Only {activeKid.name} can chat here.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  headerAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primaryBg + "90",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: "QuicksandBold",
    fontSize: 18,
    color: colors.text,
  },
  headerSubtitle: {
    fontFamily: "QuicksandMedium",
    fontSize: 12,
    color: colors.textMuted,
  },

  // Child picker
  kidsScroll: {
    flexGrow: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  kids: {
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  kidChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 4,
    paddingRight: 14,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  kidChipActive: {
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primaryBg + "40",
  },
  kidChipText: {
    fontFamily: "QuicksandBold",
    fontSize: 13,
    color: colors.textSecondary,
  },
  kidChipTextActive: {
    color: colors.primaryDark,
  },

  // Read-only footer
  readOnly: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.lavenderBorder,
    backgroundColor: colors.lavenderBg + "60",
  },
  readOnlyText: {
    fontFamily: "QuicksandSemibold",
    fontSize: 13,
    color: colors.lavenderDark,
  },
});
