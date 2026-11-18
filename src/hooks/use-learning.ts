import { useSubjects } from "@/hooks/use-subjects";
import { useUser } from "@/hooks/use-user";

// Everything the Home screen shows, composed from the hooks above
export function useHomeData() {
  const user = useUser();
  const subjects = useSubjects();

  return {
    user: user.data,
    subjects: subjects.data,
    isPending: user.isPending || subjects.isPending,
    error: user.error || subjects.error,
    refetch: () => Promise.all([user.refetch(), subjects.refetch()]),
  };
}
