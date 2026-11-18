import { ImageSourcePropType } from "react-native";

export type BaseButtonProps = {
  title?: string;
  onPress?: () => void;
  disabled?: boolean;
};

export type OptionButtonProps = BaseButtonProps & {
  selected: boolean;
  answer?: boolean;
};

export type OptionButtonImageProps = OptionButtonProps & {
  image?: ImageSourcePropType;
};

export type ButtonSecondaryImageProps = BaseButtonProps & {
  image?: () => React.ReactNode;
};
