import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "@/constants/theme";
import type { ContentKind } from "./api";

const options: { value: ContentKind; title: string }[] = [
  { value: "trainings", title: "آموزش‌ها" },
  { value: "objections", title: "پاسخ به اعتراض‌ها" },
];

export function KindSwitch({ value, onChange }: { value: ContentKind; onChange: (v: ContentKind) => void }) {
  return (
    <View style={styles.row}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            style={[styles.item, active && styles.active]}
            onPress={() => onChange(option.value)}
          >
            <Text style={[styles.text, active && styles.activeText]}>{option.title}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8, paddingHorizontal: 16 },
  item: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, borderColor: colors.border, alignItems: "center" },
  active: { backgroundColor: colors.primary, borderColor: colors.primary },
  text: { fontFamily: fonts.bold, fontSize: 13, color: colors.muted },
  activeText: { color: "#FFFFFF" },
});
