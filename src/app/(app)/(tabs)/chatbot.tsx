import { colors, fonts } from "@/theme/tokens";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

type Message = {
  id: string;
  role: "bot" | "child";
  text: string;
  time: string;
};

const SAMPLE_MESSAGES: Message[] = [
  {
    id: "1",
    role: "bot",
    text: "Hi! I'm so happy to see you. How are you feeling today?",
    time: "10:02",
  },
  {
    id: "2",
    role: "child",
    text: "I feel a bit worried about school",
    time: "10:03",
  },
  {
    id: "3",
    role: "bot",
    text: "Thanks for telling me. It's okay to feel worried. What is making you feel that way?",
    time: "10:03",
  },
  { id: "4", role: "child", text: "We have a test tomorrow", time: "10:04" },
  {
    id: "5",
    role: "bot",
    text: "That makes sense. Let's try something together: take a slow breath in, and a slow breath out. Ready?",
    time: "10:04",
  },
  { id: "6", role: "child", text: "Okay", time: "10:05" },
  {
    id: "7",
    role: "bot",
    text: "Great job! How does your body feel now?",
    time: "10:05",
  },
];

export default function ChatbotScreen() {
  const [messages, setMessages] = useState<Message[]>(SAMPLE_MESSAGES);
  const [input, setInput] = useState("");
  const listRef = useRef<FlatList<Message>>(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const sub = Keyboard.addListener("keyboardDidShow", () => {
      listRef.current?.scrollToEnd({ animated: true });
    });
    return () => sub.remove();
  }, []);

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      { id: String(Date.now()), role: "child", text, time: "Now" },
    ]);
    setInput("");
    // TODO: call the chatbot here and append the bot reply
  };

  const renderItem = ({ item }: { item: Message }) => {
    const isChild = item.role === "child";
    return (
      <View style={[styles.row, isChild ? styles.rowChild : styles.rowBot]}>
        {!isChild && (
          <View style={styles.avatar}>
            <Ionicons name="happy-outline" size={20} color={colors.primary} />
          </View>
        )}
        <View
          style={[
            styles.bubble,
            isChild ? styles.bubbleChild : styles.bubbleBot,
          ]}
        >
          <Text
            style={[styles.messageText, isChild && styles.messageTextChild]}
          >
            {item.text}
          </Text>
          <Text style={[styles.time, isChild && styles.timeChild]}>
            {item.time}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={"padding"}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerAvatar}>
          <Ionicons name="happy-outline" size={24} color={colors.primary} />
        </View>
        <View>
          <Text style={styles.headerTitle}>Chat Buddy</Text>
          <Text style={styles.headerSubtitle}>Here to talk with you</Text>
        </View>
      </View>

      <SafeAreaView style={styles.container} edges={[]}>
        {/* Messages */}
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={() =>
            listRef.current?.scrollToEnd({ animated: true })
          }
          showsVerticalScrollIndicator={false}
        />

        {/* Input bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Type a message..."
            placeholderTextColor={colors.text}
            multiline
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              !input.trim() && styles.sendButtonDisabled,
            ]}
            onPress={handleSend}
            disabled={!input.trim()}
            activeOpacity={0.8}
          >
            <Ionicons name="send" size={18} color={colors.white} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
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
  headerTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.text,
  },
  headerSubtitle: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.textMuted,
  },

  // Messages
  listContent: {
    padding: 16,
    paddingBottom: 8,
  },
  row: {
    flexDirection: "row",
    marginBottom: 12,
    alignItems: "flex-end",
  },
  rowBot: { justifyContent: "flex-start" },
  rowChild: { justifyContent: "flex-end" },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primaryBg + "90",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  bubble: {
    maxWidth: "78%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleBot: {
    backgroundColor: colors.primaryBg + "90",
    borderBottomLeftRadius: 4,
  },
  bubbleChild: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },
  messageTextChild: {
    color: colors.white,
  },
  time: {
    fontFamily: fonts.regular,
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 4,
    alignSelf: "flex-end",
  },
  timeChild: {
    color: colors.white,
    opacity: 0.8,
  },

  // Input
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    maxHeight: 110,
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 22,
    backgroundColor: colors.primaryBg + "90",
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.text,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  sendButtonDisabled: {
    opacity: 0.4,
  },
});
