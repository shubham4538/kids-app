import { Ionicons } from "@expo/vector-icons";
import { ReactNode, useEffect, useRef, useState } from "react";
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import type { ChatMessage } from "@/constants/chat";
import { colors } from "@/theme/tokens";

type Props = {
  messages: ChatMessage[];
  botIcon?: keyof typeof Ionicons.glyphMap;
  // Omit to make the thread read-only
  onSend?: (text: string) => void;
  placeholder?: string;
  // Quick replies shown above the input
  suggestions?: string[];
  // Shown in place of the input when read-only
  footer?: ReactNode;
};

// Message list styled like the child's Chatbot tab
export default function ChatThread({
  messages,
  botIcon = "happy-outline",
  onSend,
  placeholder = "Type a message...",
  suggestions,
  footer,
}: Props) {
  const [input, setInput] = useState("");
  const listRef = useRef<FlatList<ChatMessage>>(null);

  useEffect(() => {
    const sub = Keyboard.addListener("keyboardDidShow", () => {
      listRef.current?.scrollToEnd({ animated: true });
    });
    return () => sub.remove();
  }, []);

  const send = (value = input) => {
    const text = value.trim();
    if (!text || !onSend) return;
    onSend(text);
    setInput("");
  };

  const renderItem = ({ item }: { item: ChatMessage }) => {
    const isUser = item.role === "user";
    return (
      <View style={[styles.row, isUser ? styles.rowUser : styles.rowBot]}>
        {!isUser && (
          <View style={styles.avatar}>
            <Ionicons name={botIcon} size={20} color={colors.primary} />
          </View>
        )}
        <View
          style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleBot]}
        >
          <Text style={[styles.messageText, isUser && styles.messageTextUser]}>
            {item.text}
          </Text>
          {!!item.time && (
            <Text style={[styles.time, isUser && styles.timeUser]}>
              {item.time}
            </Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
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

      {onSend ? (
        <>
          {!!suggestions?.length && (
            <ScrollView
              horizontal
              style={styles.suggestionsScroll}
              contentContainerStyle={styles.suggestions}
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {suggestions.map((s) => (
                <Pressable key={s} style={styles.chip} onPress={() => send(s)}>
                  <Text style={styles.chipText}>{s}</Text>
                </Pressable>
              ))}
            </ScrollView>
          )}

          <View style={styles.inputBar}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder={placeholder}
              placeholderTextColor={colors.textMuted}
              multiline
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                !input.trim() && styles.sendButtonDisabled,
              ]}
              onPress={() => send()}
              disabled={!input.trim()}
              activeOpacity={0.8}
            >
              <Ionicons name="send" size={18} color={colors.white} />
            </TouchableOpacity>
          </View>
        </>
      ) : (
        footer
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
  rowUser: { justifyContent: "flex-end" },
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
  bubbleUser: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontFamily: "QuicksandMedium",
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },
  messageTextUser: {
    color: colors.white,
  },
  time: {
    fontFamily: "QuicksandRegular",
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 4,
    alignSelf: "flex-end",
  },
  timeUser: {
    color: colors.white,
    opacity: 0.8,
  },

  // Suggestions
  suggestionsScroll: {
    flexGrow: 0,
  },
  suggestions: {
    gap: 8,
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: colors.primaryBorder + "80",
    backgroundColor: colors.primaryBg + "30",
  },
  chipText: {
    fontFamily: "QuicksandBold",
    fontSize: 13,
    color: colors.primaryDark,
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
    fontFamily: "QuicksandMedium",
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
