import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";

import {
  ButtonSecondaryImageProps,
  OptionButtonImageProps,
  OptionButtonProps,
} from "@/lib/types/button";
import { FontAwesome6 } from "@expo/vector-icons";

export function OptionButtonImage({
  title,
  image,
  selected,
  onPress,
}: OptionButtonImageProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.button, selected && styles.selected]}
    >
      {image && <Image source={image} style={styles.image} />}

      <Text style={[styles.title, selected && styles.selectedText]}>
        {title}
      </Text>
    </Pressable>
  );
}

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

export function OptionAnswerImage({
  title,
  selected,
  answer,
  onPress,
  disabled,
  image,
}: OptionButtonImageProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.button,
        styles.buttonImage,
        selected ? (answer ? styles.selected : styles.wrong) : styles.default,
      ]}
      disabled={disabled}
    >
      <FontAwesome6 name={title} size={15} color="red" />
      <Text
        style={[
          styles.title,
          selected
            ? answer
              ? styles.selectedText
              : styles.wrongText
            : styles.defaultText,
          disabled && styles.disabledText,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export function OptionAnswer({
  title,
  selected,
  answer,
  onPress,
  disabled,
}: OptionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.button,
        selected ? (answer ? styles.selected : styles.wrong) : styles.default,
      ]}
      disabled={disabled}
    >
      <Text
        style={[
          styles.title,
          selected
            ? answer
              ? styles.selectedText
              : styles.wrongText
            : styles.defaultText,
          disabled && styles.disabledText,
        ]}
      >
        {title}
      </Text>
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
        style={[
          styles.title,
          styles.defaultText,
          selected && styles.selectedText,
        ]}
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
    padding: 16,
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
  selectedText: {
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
