import { useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import Toast from "react-native-toast-message";

import { useKids } from "@/hooks/use-kids";
import { feedback } from "@/lib/feedback";
import { selectKid } from "@/services/kids-serivice";
import { useParentLock } from "@/utils/parent-lock-state";

// Kids list plus whichever child is currently active
export function useActiveKid() {
  const kids = useKids();
  const list = kids.data?.kids ?? [];
  const activeId =
    kids.data?.activeId ?? (list.length === 1 ? list[0].id : null);

  return {
    list,
    activeId,
    activeKid: list.find((k) => k.id === activeId),
    isLoading: kids.isLoading,
    error: kids.error,
    refetch: kids.refetch,
  };
}

// Switches the active child without resetting cached data, so the root
// layout doesn't drop back to its loading screen (which would lock the
// parent area). Everything refetches for the new child in the background.
export function useParentSwitchKid() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: selectKid,
    onMutate: () => feedback.select(),
    onSuccess: () => queryClient.invalidateQueries(),
    onError: () =>
      Toast.show({ type: "error", text1: "Couldn't switch profile" }),
  });
}

// Leaves the parent area: back to the child app, or to the PIN on a parent's phone
export function useExitParentArea() {
  const { lock, deviceMode } = useParentLock();
  const { list, activeId } = useActiveKid();
  const isParentPhone = deviceMode === "parent";

  const exit = () => {
    feedback.tap();
    const target = isParentPhone
      ? "/parent-lock"
      : list.length > 1 && !activeId
        ? "/select-kid"
        : "/(app)/(tabs)";
    router.replace(target);
    lock();
  };

  return { exit, isParentPhone };
}
