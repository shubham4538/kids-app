import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchUser, updateUser, User } from "@/services/user-service";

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
    mutationFn: async (patch: Record<string, unknown>) => {
      const me = qc.getQueryData<User>(userKey) ?? (await fetchUser());
      return updateUser(me.id, patch);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: userKey });
      qc.invalidateQueries({ queryKey: ["kids"] });
    },
  });
}
