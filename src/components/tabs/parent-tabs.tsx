import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { colors } from "@/theme/tokens";

type IconName = keyof typeof Ionicons.glyphMap;

const tabs = [
  { name: "index", title: "Home", icon: "home" },
  { name: "kid-chats", title: "Kids' chats", icon: "chatbubbles" },
  { name: "assistant", title: "Ask", icon: "sparkles" },
  { name: "profile", title: "Profile", icon: "person" },
] as const;

// Same bar as the child app (AppTabs), with Ionicons for the parent sections
export default function ParentTabs() {
  return (
    <Tabs
      screenOptions={{
        tabBarButton: ({ ref: _ref, ...props }) => (
          <Pressable {...props} android_ripple={{ color: "transparent" }} />
        ),
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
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
                <Ionicons
                  name={(focused ? tab.icon : `${tab.icon}-outline`) as IconName}
                  size={28}
                  color={focused ? colors.primary : colors.secondary}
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
  tabBar: {
    height: 70,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 10,
  },
  tabIcon: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
  },
});
