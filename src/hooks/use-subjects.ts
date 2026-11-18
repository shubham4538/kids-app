import { useQuery } from "@tanstack/react-query";

import { fetchSubjects } from "@/services/user-subjects";

export const subjectsKey = ["subjects"] as const;
export const subjectLessonsKey = (subjectId: string) =>
  ["subject-lessons", subjectId] as const;

export const useSubjects = () =>
  useQuery({
    queryKey: subjectsKey,
    queryFn: fetchSubjects,
  });
