import { ImageSourcePropType } from "react-native";

export type OptionState = "default" | "selected" | "correct" | "wrong";

export type BaseButtonProps = {
  title?: string;
  onPress?: () => void;
  disabled?: boolean;
};

export type OptionButtonProps = BaseButtonProps & {
  selected?: boolean;
  answer?: boolean;
  state?: OptionState;
};

export type OptionButtonImageProps = OptionButtonProps & {
  image?: ImageSourcePropType;
};

export type ButtonSecondaryImageProps = BaseButtonProps & {
  image?: () => React.ReactNode;
};
