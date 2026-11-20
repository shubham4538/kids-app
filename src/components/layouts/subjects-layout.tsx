import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { feedback } from "@/lib/feedback";
import { Subject } from "@/services/user-subjects";
import ActiveSubjectCard from "../home/subject-card-lg";

type SubjectCard = {
  id: string;
  completedLessons: number;
  currentLessonNo: number;
};

export default function SubjectsLayout({ subjects }: { subjects: Subject[] }) {
  // console.log(subjects);
  const openSubject = (s: SubjectCard) => {
    feedback.tap();
    if (s.completedLessons === 0) {
      router.push({
        pathname: "/lesson/[levelId]",
        params: { levelId: 1, subjectId: s.id },
      });
    } else {
      router.push({ pathname: "/subject/[id]", params: { id: s.id } });
    }
  };

  return (
    <ScrollView>
      <View style={styles.otherSection}>
        <Text style={styles.sectionHeader}>{"Start with any Subject"}</Text>
        {subjects.map((item) => (
          <ActiveSubjectCard
            key={item.id}
            subject={item}
            onPress={() =>
              openSubject({
                id: item.id,
                completedLessons: item.completedLessons,
                currentLessonNo: item.currentLessonNo,
              })
            }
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
