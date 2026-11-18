import { LogOut } from "lucide-react-native";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

import { useColors } from "@/constants/colors";
import { useAuth } from "@/context/auth-context";

export default function LogOutButton() {
  const { signOut } = useAuth();
  const colors = useColors();
  const styles = createStyles(colors);

  return (
    <TouchableOpacity
      style={styles.logoutButton}
      activeOpacity={0.8}
      onPress={signOut}
    >
      <LogOut
        size={22}
        strokeWidth={2.25}
        color={colors.error}
        style={{ marginTop: 3 }}
      />
      <Text style={styles.logoutText}>Log Out</Text>
    </TouchableOpacity>
  );
}

const createStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    logoutButton: {
      height: 50,
      backgroundColor: colors.errorBg,
      borderRadius: 16,
      borderWidth: 2,
      borderColor: colors.errorBorder,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      marginTop: 14,
    },
    logoutText: {
      fontSize: 16,
      fontFamily: "QuicksandBold",
      color: colors.error,
    },
  });
