import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

const CustomToast = ({ text1, text2, type }: any) => {
  const config = {
    success: {
      icon: "checkmark-circle",
      color: "#38A169",
      background: "#E8F8EF",
    },
    error: {
      icon: "alert-circle",
      color: "#E53E3E",
      background: "#FFF0F0",
    },
    info: {
      icon: "information-circle",
      color: "#3182CE",
      background: "#EBF5FF",
    },
  }[type as "success" | "error" | "info"] || {
    icon: "notification-circle",
    color: "#805AD5",
    background: "#F3EFFF",
  };

  return (
    <View style={[styles.container, { backgroundColor: config.background }]}>
      <Ionicons name={config.icon as any} size={30} color={config.color} />

      <View style={styles.content}>
        <Text style={[styles.title, { color: config.color }]}>{text1}</Text>

        {text2 && <Text style={styles.message}>{text2}</Text>}
      </View>
    </View>
  );
};

export const toastConfig = {
  success: (props: any) => <CustomToast {...props} type="success" />,
  error: (props: any) => <CustomToast {...props} type="error" />,
  info: (props: any) => <CustomToast {...props} type="info" />,
};

const styles = StyleSheet.create({
  container: {
    width: "90%",
    minHeight: 70,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    elevation: 3,
  },
  content: {
    flex: 1,
  },
  title: {
    fontFamily: "QuicksandBold",
    fontSize: 16,
  },
  message: {
    fontFamily: "QuicksandMedium",
    fontSize: 13,
    color: "#555555",
    marginTop: 1,
  },
});
