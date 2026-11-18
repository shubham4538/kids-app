import { router } from "expo-router";
import { Image, StyleSheet, View } from "react-native";

import SafeLayout from "@/components/layouts/safe-layout";
import ButtonPrimaryAnimated from "@/components/ui/buttons/ButtonPrimaryAnimated";
import { ButtonSecondary } from "@/components/ui/buttons/button-main";
import { useColors } from "@/constants/colors";

export default function IntroScreen() {
  const colors = useColors();
  const styles = createStyles(colors);

  return (
    <SafeLayout>
      <View style={styles.content}>
        <View style={styles.icon}>
          <Image
            source={require("@/assets/game/languages.png")}
            style={{ height: 70, width: 70 }}
          />
        </View>

        <View style={styles.buttons}>
          <ButtonPrimaryAnimated
            title="CREATE ACCOUNT"
            onPress={() => {
              router.push("/(auth)/signup");
            }}
          />
          <ButtonSecondary
            onPress={() => {
              router.push("/(auth)/login");
            }}
          />
        </View>
      </View>
    </SafeLayout>
  );
}

const createStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    content: {
      flex: 1,
      justifyContent: "center",
    },
    icon: {
      width: 100,
      height: 100,
      borderRadius: 25,
      backgroundColor: "#F1EAFE",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 25,
    },
    buttons: {
      marginTop: 40,
      gap: 15,
    },
  });
