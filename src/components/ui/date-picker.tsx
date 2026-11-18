import RNDateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/constants/colors";

export default function DatePicker({
  value,
  selectDate,
}: {
  value?: Date;
  selectDate: (date: any) => void;
}) {
  const [showDate, setShowDate] = useState(false);
  const [date, setDate] = useState<Date | null>(null);

  const colors = useColors();
  const styles = createStyles(colors);

  return (
    <View>
      {showDate && (
        <RNDateTimePicker
          value={value || new Date()}
          onDismiss={() => {
            setShowDate(false);
          }}
          onValueChange={(event, date) => {
            setShowDate(false);
            setDate(date);
            selectDate(date);
          }}
          maximumDate={new Date()}
        />
      )}
      <Pressable style={styles.select} onPress={() => setShowDate(true)}>
        <Text style={styles.selectText}>
          {date
            ? date.toDateString()
            : value
              ? value.toDateString()
              : "Select date"}
        </Text>
      </Pressable>
    </View>
  );
}

const createStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    select: {
      height: 54,
      borderRadius: 11,
      paddingHorizontal: 14,
      justifyContent: "center",
      borderWidth: 2,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },

    selectText: {
      fontSize: 14,
      color: colors.text,
      fontFamily: "QuicksandSemibold",
    },
  });
