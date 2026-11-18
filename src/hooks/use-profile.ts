import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/context/auth-context";
import {
  getAvatarSignedUrl,
  ProfileUpdate,
  STORAGE_AVATAR_PREFIX,
  updateProfile,
  uploadAvatar,
} from "@/services/profile.service";

export { STORAGE_AVATAR_PREFIX } from "@/services/profile.service";
export type { Gender, Profile } from "@/services/profile.service";

// Same seeds and backgrounds as the Lumo prototype's avatar set
export const avatarSeeds = [
  "Aarav",
  "Diya",
  "Kabir",
  "Meera",
  "Vihaan",
  "Anika",
  "Reyansh",
  "Saanvi",
  "Arjun",
  "Ishita",
  "Vivaan",
  "Myra",
  "Advik",
  "Kiara",
  "Neel",
  "Tara",
];

export const avatarUrl = (seed: string) =>
  `https://api.dicebear.com/9.x/big-smile/png?size=160&seed=${encodeURIComponent(seed)}` +
  "&backgroundColor=FFD9B8,DCD0FF,BFE6FF,B4EFD5,FFE9A8,FFC6D2";

const SIGNED_URL_STALE_MS = 50 * 60 * 1000;

export const profileKey = (userId?: string) => ["profile", userId] as const;

export function useUpdateProfile() {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const userId = session?.user.id;

  return useMutation({
    mutationFn: (changes: ProfileUpdate) => updateProfile(userId!, changes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKey(userId) });
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
}

export function useUploadAvatar() {
  const { session } = useAuth();
  const userId = session?.user.id;

  return useMutation({
    mutationFn: (fileUri: string) => uploadAvatar(userId!, fileUri),
  });
}

// Signed URL for a private avatar photo. Refreshed before the link expires.
export function useAvatarSource(avatar: string | null | undefined) {
  const path = avatar?.startsWith(STORAGE_AVATAR_PREFIX)
    ? avatar.slice(STORAGE_AVATAR_PREFIX.length)
    : null;

  const signed = useQuery({
    queryKey: ["avatar-url", path],
    enabled: !!path,
    staleTime: SIGNED_URL_STALE_MS,
    queryFn: () => getAvatarSignedUrl(path!),
  });

  return path ? signed.data : avatar;
}
