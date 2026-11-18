import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { useColors } from "@/constants/colors";

interface ButtonProps {
  title?: string | number;
  onPress?: () => void;
  disabled?: boolean;
  height?: number; // height of the face, depth is added below it
  depth?: number; // how thick the bottom layer looks
  fontSize?: number;
  jsx?: ReactNode;
}

export default function ButtonPrimaryAnimated({
  title = "GET STARTED",
  onPress,
  disabled,
  height = 48,
  depth = 4,
  fontSize = 16,
  jsx,
}: ButtonProps) {
  const colors = useColors();
  const press = useSharedValue(0);

  const face = useAnimatedStyle(() => ({
    transform: [{ translateY: press.value * depth }],
  }));

  return (
    <View style={{ width: "100%", height: height + depth }}>
      {/* bottom layer: hidden when disabled, so a disabled button looks flat */}
      {!disabled && (
        <View
          style={[
            styles.layer,
            { top: depth, height, backgroundColor: colors.primaryDark },
          ]}
        />
      )}

      <Pressable
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => (press.value = withTiming(1, { duration: 30 }))}
        onPressOut={() => (press.value = withTiming(0, { duration: 120 }))}
        style={{ height }}
      >
        <Animated.View
          style={[
            styles.layer,
            styles.face,
            { backgroundColor: disabled ? "#e7e7e7" : colors.primary },
            face,
          ]}
        >
          {jsx && jsx}
          <Text
            style={[
              styles.text,
              { color: disabled ? "#aaa" : colors.white, fontSize },
            ]}
          >
            {title}
          </Text>
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    gap: 4,
    borderRadius: 14,
  },
  face: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  text: { fontFamily: "QuicksandBold" },
});
