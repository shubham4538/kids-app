import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Toast from "react-native-toast-message";

import Avatar from "@/components/avatar";
import SafeLayoutScroll from "@/components/layouts/safe-layout-scroll";
import StateView from "@/components/layouts/state-view";
import { useAuth } from "@/context/auth-context";
import { useKids, useSelectKid } from "@/hooks/use-kids";
import { colors, fonts, fontSizes } from "@/theme/tokens";
import { Ionicons } from "@expo/vector-icons";

export default function SelectKidScreen() {
  const { session } = useAuth();
  const name = session?.user?.phone;
  const { data, isLoading } = useKids();
  const select = useSelectKid();

  if (isLoading || !data) return <StateView kind="loading" />;

  return (
    <SafeLayoutScroll padding={24}>
      <Text style={styles.title}>Who's learning today?</Text>

      {data.kids.map((kid) => (
        <Pressable
          key={kid.id}
          disabled={select.isPending}
          style={styles.card}
          onPress={() =>
            select.mutate(kid.id, {
              onSuccess: () =>
                router.canGoBack()
                  ? router.back()
                  : router.replace("/(app)/(tabs)"),
              onError: () =>
                Toast.show({
                  type: "error",
                  text1: "Couldn't open this profile",
                }),
            })
          }
        >
          <Avatar uri={kid.avatar_url} size={64} />
          <Text style={styles.name}>{kid.name}</Text>
        </Pressable>
      ))}
      <Pressable
        style={styles.card}
        onPress={() => router.push("/parent-lock")}
      >
        <View style={styles.icon}>
          <Ionicons name="lock-closed" size={28} color={colors.purple} />
        </View>
        <View>
          <Text style={styles.title}>Parent</Text>
          <Text style={styles.sub}>{name}</Text>
        </View>
      </Pressable>
    </SafeLayoutScroll>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.xl,
    color: colors.ink900,
    textAlign: "center",
    marginBottom: 20,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: colors.gray100,
    borderRadius: 18,
    backgroundColor: colors.paper,
  },
  name: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.base,
    color: colors.ink900,
  },
  icon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  sub: {
    fontFamily: fonts.medium,
    fontSize: fontSizes.sm,
    color: colors.ink500,
  },
});
