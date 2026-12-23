import { Image } from "expo-image";

import { avatarUrl } from "@/hooks/use-profile";
import { colors } from "@/theme/tokens";

type AvatarProps = {
  // Preset face URL
  uri?: string | null;
  // Preset seed for the default face. Never pass a name: the seed is sent
  // to the avatar service.
  fallbackSeed?: string;
  size: number;
};

export default function Avatar({
  uri,
  fallbackSeed = "Lumio",
  size,
}: AvatarProps) {
  return (
    <Image
      source={{ uri: uri ?? avatarUrl(fallbackSeed) }}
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
