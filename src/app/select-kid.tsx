import { router } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";
import Toast from "react-native-toast-message";

import Avatar from "@/components/avatar";
import SafeLayoutScroll from "@/components/layouts/safe-layout-scroll";
import StateView from "@/components/layouts/state-view";
import { useKids, useSelectKid } from "@/hooks/use-kids";
import { colors, fonts, fontSizes } from "@/theme/tokens";

export default function SelectKidScreen() {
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
});
