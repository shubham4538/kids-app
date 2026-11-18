import { Image } from "expo-image";

import {
  avatarUrl,
  STORAGE_AVATAR_PREFIX,
  useAvatarSource,
} from "@/hooks/use-profile";
import { colors } from "@/theme/tokens";

type AvatarProps = {
  // Preset face URL, local file, or a private "storage:" photo
  uri?: string | null;
  // Preset seed for the default face. Never pass a name: the seed is sent
  // to the avatar service.
  fallbackSeed?: string;
  size: number;
};

export default function Avatar({ uri, fallbackSeed = "Lumio", size }: AvatarProps) {
  const source = useAvatarSource(uri);
  // A private photo shows the plain background while its link loads,
  // rather than flashing the default face
  const isPhoto = !!uri?.startsWith(STORAGE_AVATAR_PREFIX);

  return (
    <Image
      source={isPhoto ? source && { uri: source } : { uri: uri ?? avatarUrl(fallbackSeed) }}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.purpleBlush,
      }}
      contentFit="cover"
      transition={150}
    />
  );
}
