import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { colors, fonts } from "@/constants/theme";

type Props = {
  items: number[];
  value: number;
  onChange: (value: number) => void;
  label: (value: number) => string;
};

// ردیف انتخابی که افقی اسکرول می‌شود
export function Chips({ items, value, onChange, label }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} keyboardShouldPersistTaps="handled">
      {items.map((item) => (
        <Pressable key={item} style={[styles.chip, value === item && styles.active]} onPress={() => onChange(item)}>
          <Text style={[styles.text, value === item && styles.activeText]}>{label(item)}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8 },
  chip: { minWidth: 52, alignItems: "center", borderWidth: 1.5, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  active: { backgroundColor: colors.primary, borderColor: colors.primary },
  text: { fontFamily: fonts.regular, fontSize: 13, color: colors.text },
  activeText: { color: "#FFFFFF" },
});
