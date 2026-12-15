import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ChatThread from "@/components/chat/chat-thread";
import {
  ChatMessage,
  chatTime,
  PARENT_CHAT_SUGGESTIONS,
  PARENT_CHAT_WELCOME,
} from "@/constants/chat";
import { colors } from "@/theme/tokens";

// The parent's own assistant chat, separate from the child's Chat Buddy
export default function ParentAssistantScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    PARENT_CHAT_WELCOME,
  ]);

  const handleSend = (text: string) => {
    setMessages((prev) => [
      ...prev,
      { id: String(Date.now()), role: "user", text, time: chatTime() },
    ]);
    // TODO: call the parent assistant here and append the bot reply
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.headerAvatar}>
          <Ionicons name="sparkles" size={22} color={colors.lavenderDark} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Parent helper</Text>
          <Text style={styles.headerSubtitle}>
            Ask about learning, progress and parenting
          </Text>
        </View>
      </View>

      <ChatThread
        messages={messages}
        botIcon="sparkles-outline"
        onSend={handleSend}
        placeholder="Ask anything..."
        suggestions={messages.length === 1 ? PARENT_CHAT_SUGGESTIONS : undefined}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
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
    backgroundColor: colors.lavenderBg + "90",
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
});
