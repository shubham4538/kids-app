import { StyleSheet, TextInput, TextInputProps, View } from "react-native";

import { useColors } from "@/constants/colors";

type InputTextProps = TextInputProps & {
  disabled?: boolean;
};

export default function InputText({
  disabled = false,
  ...props
}: InputTextProps) {
  const colors = useColors();
  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <TextInput
        {...props}
        editable={!disabled}
        style={[styles.input, disabled && styles.disabled]}
        placeholderTextColor="#999999"
      />
    </View>
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    container: {
      width: "100%",
    },
    input: {
      height: 54,
      paddingHorizontal: 16,
      borderWidth: 2,
      borderColor: "#D1D5DB",
      borderRadius: 12,
      backgroundColor: "#F9FAFB",
      color: colors.text,
      fontSize: 16,
      fontFamily: "QuicksandSemibold",
      fontWeight: "normal",
    },
    disabled: {
      backgroundColor: "#E5E7EB",
      color: "#9CA3AF",
      borderColor: "#E5E7EB",
    },
  });
