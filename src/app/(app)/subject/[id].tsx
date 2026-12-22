import { router, useLocalSearchParams } from "expo-router";

import {
  ActiveSectionCard,
  CompletedSectionCard,
} from "@/components/layouts/lesson-card";
import SafeLayoutScroll from "@/components/layouts/safe-layout-scroll";
import StateView from "@/components/layouts/state-view";
import HeaderBack from "@/components/ui/header-back";
import { useLessonList } from "@/hooks/use-lesson";
import { useSubjects } from "@/hooks/use-subjects";
import { formatTime } from "@/lib/functions/time-left";
import { View } from "react-native";

export default function SubjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    data: subjectData,
    isLoading,
    isError: subjectsError,
    refetch: refetchSubjects,
  } = useSubjects();
  const subject = subjectData?.filter((subject) => subject.id === id)[0];
  const {
    data: lessons,
    isError: lessonsError,
    refetch: refetchLessons,
  } = useLessonList(subject?.id);

  if (subjectsError || lessonsError) {
    return (
      <>
        <HeaderBack title={subject?.name ?? "Subject"} />
        <StateView
          kind="error"
          onRetry={() => {
            refetchSubjects();
            refetchLessons();
          }}
        />
      </>
    );
  }
  if (isLoading || !lessons) return <StateView kind="loading" />;
  // console.log(lessons);

  return (
    <>
      <HeaderBack title={subject?.name ?? "Subject"} />
      {lessons && lessons.length > 0 ? (
        <SafeLayoutScroll padding={40}>
          <View style={{ gap: 20 }}>
            {lessons?.map((l) =>
              // components changes required
              l.completed ? (
                <CompletedSectionCard
                  key={l.lessonNo}
                  title={`Lesson ${l.lessonNo}`}
                  onPressReview={() =>
                    router.push({
                      pathname: "/lesson/[levelId]",
                      params: { levelId: l.lessonNo, subjectId: subject?.id },
                    })
                  }
                />
              ) : (
                <ActiveSectionCard
                  key={l.lessonNo}
                  currentProgress={l.position}
                  totalProgress={l.total}
                  timeSpent={formatTime(l.timeSpent)}
                  title={`Lesson ${l.lessonNo}`}
                  onPressContinue={() =>
                    router.push({
                      pathname: "/lesson/[levelId]",
                      params: { levelId: l.lessonNo, subjectId: subject?.id },
                    })
                  }
                />
              ),
            )}
          </View>
        </SafeLayoutScroll>
      ) : (
        <StateView kind="empty" title="Nothing to see here!"></StateView>
      )}
    </>
  );
}
