import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { colors, fonts } from "@/constants/theme";
import { createTask, getTree, Member } from "@/features/team/api";
import { fa, formatDay } from "@/utils/date";

const dateFor = (offset: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  date.setHours(23, 59, 0, 0); // مهلت تا آخر همان روز
  return date;
};
const dayOptions = [-1, ...Array.from({ length: 21 }, (_, i) => i)]; // ‎-۱ یعنی بدون مهلت

export default function TaskFormScreen() {
  const { memberId } = useLocalSearchParams<{ memberId?: string }>();
  const [members, setMembers] = useState<Member[]>([]);
  const [selected, setSelected] = useState<string[]>(memberId ? [memberId] : []);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [day, setDay] = useState(-1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const message = (e: unknown) => (e instanceof Error ? e.message : "خطای ناشناخته");

  useEffect(() => {
    getTree().then(setMembers).catch((e) => setError(message(e)));
  }, []);

  const toggle = (id: string) =>
    setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  async function handleSave() {
    setError("");
    setLoading(true);
    try {
      await createTask({
        title,
        description: description.trim() || undefined,
        dueAt: day < 0 ? undefined : dateFor(day).toISOString(),
        memberIds: selected,
      });
      router.back();
    } catch (e) {
      setError(message(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="بازگشت">
          <Ionicons name="arrow-forward" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>وظیفه‌ی جدید</Text>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TextField label="عنوان" icon="checkbox-outline" maxLength={150} value={title} onChangeText={setTitle} />
          <TextField label="توضیح (اختیاری)" icon="document-text-outline" multiline value={description} onChangeText={setDescription} />

          <Text style={styles.label}>مهلت</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
            {dayOptions.map((i) => (
              <Pressable key={i} style={[styles.chip, day === i && styles.chipActive]} onPress={() => setDay(i)}>
                <Text style={[styles.chipText, day === i && styles.chipTextActive]}>
                  {i < 0 ? "بدون مهلت" : i === 0 ? "امروز" : i === 1 ? "فردا" : formatDay(dateFor(i))}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <Text style={styles.label}>برای چه کسانی؟ ({fa(selected.length)} نفر)</Text>
          <View style={styles.row}>
            <Pressable style={styles.chip} onPress={() => setSelected(members.map((m) => m.id))}>
              <Text style={styles.chipText}>همه</Text>
            </Pressable>
            <Pressable style={styles.chip} onPress={() => setSelected(members.filter((m) => m.depth === 1).map((m) => m.id))}>
              <Text style={styles.chipText}>فقط مستقیم‌ها</Text>
            </Pressable>
            <Pressable style={styles.chip} onPress={() => setSelected([])}>
              <Text style={styles.chipText}>هیچ‌کدام</Text>
            </Pressable>
          </View>

          {members.map((member) => {
            const checked = selected.includes(member.id);
            return (
              <Pressable key={member.id} style={styles.member} onPress={() => toggle(member.id)} accessibilityRole="checkbox" accessibilityState={{ checked }}>
                <Ionicons name={checked ? "checkbox" : "square-outline"} size={24} color={checked ? colors.primary : colors.muted} />
                <Text style={styles.name}>{member.fullName}</Text>
                <Text style={styles.level}>سطح {fa(member.depth)}</Text>
              </Pressable>
            );
          })}

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title="ثبت وظیفه" onPress={handleSave} loading={loading} disabled={title.trim().length < 2 || !selected.length} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 20, paddingVertical: 12 },
  title: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
  content: { padding: 20, gap: 10 },
  label: { fontFamily: fonts.bold, fontSize: 13, color: colors.text, alignSelf: "flex-start", marginTop: 8 },
  row: { flexDirection: "row", gap: 8 },
  chip: { borderWidth: 1.5, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontFamily: fonts.regular, fontSize: 13, color: colors.text },
  chipTextActive: { color: "#FFFFFF" },
  member: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10 },
  name: { flex: 1, fontFamily: fonts.regular, color: colors.text, textAlign: "left" },
  level: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  error: { fontFamily: fonts.regular, color: colors.danger, textAlign: "center" },
});
