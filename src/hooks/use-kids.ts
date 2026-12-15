import {
  addKid,
  AddKidInput,
  fetchKids,
  selectKid,
} from "@/services/kids-serivice";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type Kid = { id: string; name: string; avatar_url: string | null };
export const kidsKey = ["kids"] as const;

export const useKids = (enabled = true) =>
  useQuery({
    queryKey: kidsKey,
    queryFn: fetchKids,
    enabled,
    retry: false,
  });

export function useSelectKid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: selectKid,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: kidsKey });
      await qc.resetQueries({ predicate: (q) => q.queryKey[0] !== "kids" });
    },
  });
}

export function useAddKid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: AddKidInput) => addKid(input),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: kidsKey });
      await qc.invalidateQueries({ queryKey: ["subjects"] });
    },
  });
}
