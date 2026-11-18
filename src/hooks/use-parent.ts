import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/context/auth-context";
import { profileKey } from "@/hooks/use-profile";
import { fetchParentReport } from "@/services/parent.service";
import {
  cancelAccountDeletion,
  fetchDeletionGraceDays,
  requestAccountDeletion,
} from "@/services/profile.service";

export function useParentReport(enabled: boolean) {
  const userId = useAuth().session?.user.id;
  return useQuery({
    queryKey: ["parent-report", userId],
    queryFn: fetchParentReport,
    enabled: enabled && !!userId,
  });
}

export function useDeletionGraceDays() {
  return useQuery({ queryKey: ["deletion-grace-days"], queryFn: fetchDeletionGraceDays });
}

// Requesting deletion signs the child out (AuthProvider sends the app back
// to the intro), so no cached data of this child may remain
export function useRequestDeletion() {
  const userId = useAuth().session?.user.id;
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => requestAccountDeletion(userId!),
    onSuccess: () => queryClient.clear(),
  });
}

export function useCancelDeletion() {
  const userId = useAuth().session?.user.id;
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelAccountDeletion,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: profileKey(userId) }),
  });
}
