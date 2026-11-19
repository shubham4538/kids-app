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

export default function SubjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: subjectData, isLoading } = useSubjects();
  const subject = subjectData?.filter((subject) => subject.id === id)[0];
  const { data: lessons } = useLessonList(subject?.id);

  if (isLoading || !lessons) return <StateView kind="loading" />;
  console.log(lessons, "=======");

  return (
    <>
      <HeaderBack title={subject?.name ?? "Subject"} />
      {lessons && lessons.length > 0 ? (
        <SafeLayoutScroll padding={40}>
          {lessons?.map((l) =>
            // components changes required
            l.completed ? (
              <CompletedSectionCard
                key={l.lessonNo}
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
        </SafeLayoutScroll>
      ) : (
        <StateView kind="empty" title="Nothing to see here!"></StateView>
      )}
    </>
  );
}
