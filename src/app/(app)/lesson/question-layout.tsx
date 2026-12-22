import {
  OptionAnswer,
  OptionAnswerImage,
} from "@/components/ui/buttons/button-option";
import { imageUrl } from "@/lib/functions/question-image";
import { OptionState } from "@/lib/types/button";
import { LessonQuestion } from "@/services/user-lessons";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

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
  const isImage = question.is_image;
  const answerName = question.options[question.correct_index];

  const stateOf = (option: string, i: number): OptionState => {
    if (!checked) return option === selected ? "selected" : "default"; // blue, nothing revealed
    if (i === question.correct_index) return "correct"; // the right one always shows green
    if (option === selected) return "wrong";
    return "default";
  };

  return (
    <View style={styles.content}>
      <Text style={styles.title}>{question.prompt}</Text>
      {isImage && question.question_image && (
        <Image
          source={{ uri: imageUrl(question.category, answerName, "question") }}
          cachePolicy="memory-disk"
          style={styles.questionImage}
          contentFit="contain"
        />
      )}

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
                image={{ uri: imageUrl(question.category, option, "option") }}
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
  questionImage: { width: "100%", height: 160 },
  list: { gap: 10 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: { width: "48%" },
});
