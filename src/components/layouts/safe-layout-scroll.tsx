import { ScrollView, ScrollViewProps, View } from "react-native";
import { Edges, SafeAreaView } from "react-native-safe-area-context";

type Props = ScrollViewProps & {
  edges?: Edges;
  padding?: number;
  children: React.ReactNode;
};

function SafeLayoutScroll({
  edges = [],
  padding = 0,
  children,
  ...props
}: Props) {
  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView showsVerticalScrollIndicator={false} {...props}>
        <View style={{ paddingBottom: padding, padding: 20 }}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default SafeLayoutScroll;
