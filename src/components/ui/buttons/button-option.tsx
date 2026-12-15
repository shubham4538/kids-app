import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, TouchableOpacity } from "react-native";

import {
  ButtonSecondaryImageProps,
  OptionButtonImageProps,
  OptionButtonProps,
} from "@/lib/types/button";
import { colors } from "@/theme/tokens";

const LOOK = {
  default: { bg: colors.background, border: colors.border, text: colors.text },
  selected: {
    bg: colors.skyBg,
    border: colors.skyBorder,
    text: colors.skyDark,
  },
  correct: {
    bg: colors.successBg,
    border: colors.successBorder,
    text: colors.success,
  },
  wrong: { bg: colors.errorBg, border: colors.error, text: colors.error },
};

// export function OptionButtonImage({
//   title,
//   image,
//   selected,
//   onPress,
// }: OptionButtonImageProps) {
//   return (
//     <Pressable
//       onPress={onPress}
//       style={[styles.button, selected && styles.selected]}
//     >
//       {image && <Image source={image} style={styles.image} />}

//       <Text style={[styles.title, selected && styles.rightText]}>
//         {title}
//       </Text>
//     </Pressable>
//   );
// }

export function ButtonSecondaryImage({
  title,
  image,
  onPress,
  disabled,
}: ButtonSecondaryImageProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.6}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, styles.default, disabled && { opacity: 0.6 }]}
    >
      <Text style={[styles.title, styles.defaultText]}>{title}</Text>
      {image && image()}
    </TouchableOpacity>
  );
}

export function OptionAnswer({
  title,
  state = "default",
  disabled,
  onPress,
}: OptionButtonProps) {
  const look = LOOK[state];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        { backgroundColor: look.bg, borderColor: look.border },
        disabled && { opacity: 0.5 },
      ]}
    >
      <Text style={[styles.title, { color: look.text }]}>{title}</Text>
    </Pressable>
  );
}

export function OptionAnswerImage({
  title,
  state = "default",
  disabled,
  onPress,
  image,
}: OptionButtonImageProps) {
  const look = LOOK[state];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        styles.buttonImage,
        { backgroundColor: look.bg, borderColor: look.border },
        disabled && { opacity: 0.5 },
      ]}
    >
      <Image source={image} style={{ height: 70, width: 55 }} />
      <Text style={[styles.title, { color: look.text }]}>{title}</Text>
    </Pressable>
  );
}

export function OptionSelect({ title, selected, onPress }: OptionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.button, styles.default, selected && styles.selected]}
    >
      <Text
        style={[styles.title, styles.defaultText, selected && styles.rightText]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 60,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 15,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },

  buttonImage: {
    minHeight: 140,
    padding: 10,
    flexDirection: "column",
    alignItems: "center",
    gap: 14,
  },

  default: {
    backgroundColor: "#fff",
    borderColor: "#dedede",
  },

  selected: {
    backgroundColor: "#E9FAD9",
    borderColor: "#58CC02",
  },

  wrong: {
    backgroundColor: "#FFECEC",
    borderColor: "#FF5252",
  },

  title: {
    flex: 1,
    fontFamily: "QuicksandBold",
    fontSize: 16,
  },

  defaultText: {
    color: "#5a5a5a",
  },
  disabledText: {
    color: "#bababa",
  },
  rightText: {
    color: "#46A302",
  },
  wrongText: {
    color: "#ff3535",
  },

  image: {
    width: 42,
    height: 42,
    resizeMode: "contain",
  },
});
