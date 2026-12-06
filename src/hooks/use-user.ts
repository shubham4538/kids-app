import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchUser, updateUser } from "@/services/user-service";

const userKey = ["user"] as const;

export const useUser = () =>
  useQuery({
    queryKey: userKey,
    queryFn: fetchUser,
    retry: false,
  });

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: userKey }),
  });
}
