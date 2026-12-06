import { colors } from "@/theme/tokens";
import { Tabs } from "expo-router";
import { Image, Pressable, StyleSheet, View } from "react-native";

const TAB_ICON_SIZE = 30;

const ICONS = {
  home: {
    outline: require("../../../assets/images/tab-icons/home.png"),
    filled: require("../../../assets/images/tab-icons/home-filled.png"),
  },
  chatbot: {
    outline: require("../../../assets/images/tab-icons/message.png"),
    filled: require("../../../assets/images/tab-icons/message-filled.png"),
  },
  profile: {
    outline: require("../../../assets/images/tab-icons/profile.png"),
    filled: require("../../../assets/images/tab-icons/profile-filled.png"),
  },
} as const;

const tabs = [
  { name: "index", title: "Home", icon: "home" },
  { name: "chatbot", title: "Chatbot", icon: "chatbot" },
  { name: "profile", title: "Profile", icon: "profile" },
] as const;

export default function AppTabs() {
  return (
    <Tabs
      screenOptions={{
        tabBarButton: ({ ref: _ref, ...props }) => (
          <Pressable {...props} android_ripple={{ color: "transparent" }} />
        ),
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          height: 70,
          justifyContent: "center",
          alignItems: "center",
          paddingTop: 10,
        },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarAccessibilityLabel: tab.title,
            tabBarIcon: ({ focused }) => (
              <View style={styles.tabIcon}>
                <Image
                  source={
                    focused ? ICONS[tab.icon].filled : ICONS[tab.icon].outline
                  }
                  style={{
                    width: TAB_ICON_SIZE,
                    height: TAB_ICON_SIZE,
                    tintColor: focused ? colors.primary : colors.secondary,
                  }}
                  resizeMode="contain"
                />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIcon: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
  },
});
