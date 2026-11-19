import {
  OptionAnswer,
  OptionAnswerImage,
} from "@/components/ui/buttons/button-option";
import { OptionState } from "@/lib/types/button";
import { LessonQuestion } from "@/services/user-lessons";
import { StyleSheet, Text, View } from "react-native";

const IMAGE_BASE = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/storage/v1/object/public/images/half`;

type Props = {
  question: LessonQuestion;
  selected: string | null; // the option the kid has picked
  checked: boolean; // true after the parent's Check press
  onSelect: (option: string, index: number) => void;
};

export default function QuestionLayout({
  question,
  selected,
  checked,
  onSelect,
}: Props) {
  const isImage = question.category !== "image";

  const stateOf = (option: string, i: number): OptionState => {
    if (!checked) return option === selected ? "selected" : "default"; // blue, nothing revealed
    if (i === question.correct_index) return "correct"; // the right one always shows green
    if (option === selected) return "wrong";
    return "default";
  };

  return (
    <View style={styles.content}>
      <Text style={styles.title}>{question.prompt}</Text>

      <View style={isImage ? styles.grid : styles.list}>
        {question.options.map((option, i) => {
          const state = stateOf(option, i);
          const props = {
            title: option,
            state,
            disabled: checked && state === "default", // locked after checking, unpicked ones dim
            onPress: () => !checked && onSelect(option, i),
          };

          return isImage ? (
            <View key={option} style={styles.tile}>
              <OptionAnswerImage
                {...props}
                image={{
                  uri: `${IMAGE_BASE}/${option.toLowerCase()}_right.png`,
                }}
              />
            </View>
          ) : (
            <OptionAnswer key={option} {...props} />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    gap: 30,
    paddingVertical: 15,
    paddingHorizontal: 5,
  },
  title: {
    fontFamily: "QuicksandBold",
    fontSize: 20,
  },
  list: { gap: 10 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: { width: "48%" },
});
