import { SafeAreaView } from "react-native-safe-area-context";

function SafeLayout({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: "#fff",
        paddingHorizontal: 20,
        padding: 5,
      }}
    >
      {children}
    </SafeAreaView>
  );
}

export default SafeLayout;
