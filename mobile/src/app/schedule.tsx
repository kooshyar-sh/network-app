import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { colors, fonts } from "@/constants/theme";
import { createFollowUp, createMeeting } from "@/features/pipeline/api";
import { syncReminders } from "@/features/reminders";
import { fa, formatDay } from "@/utils/date";

const hours = Array.from({ length: 16 }, (_, i) => i + 8); // ۸ تا ۲۳
const minutes = [0, 15, 30, 45];

function Chips<T extends number>({ items, value, onChange, label }: { items: T[]; value: number; onChange: (v: T) => void; label: (v: T) => string }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {items.map((item) => (
        <Pressable key={item} style={[styles.chip, value === item && styles.chipActive]} onPress={() => onChange(item)}>
          <Text style={[styles.chipText, value === item && styles.chipTextActive]}>{label(item)}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export default function ScheduleScreen() {
  const { type, contactId, name } = useLocalSearchParams<{ type: "meeting" | "followup"; contactId: string; name: string }>();
  const [day, setDay] = useState(1); // فردا
  const [hour, setHour] = useState(18);
  const [minute, setMinute] = useState(0);
  const [scenario, setScenario] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const dateFor = (offset: number) => {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return date;
  };

  async function handleSave() {
    setError("");
    const when = dateFor(day);
    when.setHours(hour, minute, 0, 0);
    if (when < new Date()) return setError("این زمان گذشته است");

    setLoading(true);
    try {
      if (type === "meeting") await createMeeting(contactId, when.toISOString());
      else await createFollowUp(contactId, when.toISOString(), scenario);
      syncReminders();
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطای ناشناخته");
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
        <Text style={styles.title}>
          {type === "meeting" ? "جلسه با" : "پیگیری"} {name}
        </Text>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>روز</Text>
          <Chips items={Array.from({ length: 21 }, (_, i) => i)} value={day} onChange={setDay}
            label={(i) => (i === 0 ? "امروز" : i === 1 ? "فردا" : formatDay(dateFor(i)))} />
          <Text style={styles.selected}>{formatDay(dateFor(day))}</Text>

          <Text style={styles.label}>ساعت</Text>
          <Chips items={hours} value={hour} onChange={setHour} label={fa} />
          <Text style={styles.label}>دقیقه</Text>
          <Chips items={minutes} value={minute} onChange={setMinute} label={fa} />

          {type === "followup" && (
            <>
              <Text style={styles.label}>سناریوی پیگیری</Text>
              <TextInput style={styles.input} multiline value={scenario} onChangeText={setScenario}
                placeholder="چه می‌خواهی بگویی یا بفرستی؟" placeholderTextColor={colors.muted} />
            </>
          )}

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title="ذخیره" onPress={handleSave} loading={loading} />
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
  selected: { fontFamily: fonts.regular, fontSize: 13, color: colors.primary, alignSelf: "flex-start" },
  row: { gap: 8 },
  chip: { minWidth: 52, borderWidth: 1.5, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, alignItems: "center" },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontFamily: fonts.regular, fontSize: 13, color: colors.text },
  chipTextActive: { color: "#FFFFFF" },
  input: { fontFamily: fonts.regular, minHeight: 100, textAlignVertical: "top", borderWidth: 1.5, borderColor: colors.border, borderRadius: 14, padding: 14, color: colors.text },
  error: { fontFamily: fonts.regular, color: colors.danger, textAlign: "center" },
});
