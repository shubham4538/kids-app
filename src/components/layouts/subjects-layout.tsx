import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { feedback } from "@/lib/feedback";
import { Subject } from "@/services/user-subjects";
import ActiveSubjectCard from "../home/subject-card-lg";

export default function SubjectsLayout({ subjects }: { subjects: Subject[] }) {
  const openSubject = (id: string) => {
    feedback.tap();
    router.push({ pathname: "/subject/[id]", params: { id } });
  };

  console.log(subjects);

  return (
    <ScrollView>
      <View style={styles.otherSection}>
        <Text style={styles.sectionHeader}>{"Start with any Subject"}</Text>
        {subjects.map((item) => (
          <ActiveSubjectCard
            key={item.id}
            subject={item}
            onPress={() => openSubject(item.id)}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  otherSection: {
    marginTop: 8,
  },
  sectionHeader: {
    fontSize: 18,
    fontFamily: "QuicksandBold",
    color: "#1E293B",
    marginBottom: 12,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
});
