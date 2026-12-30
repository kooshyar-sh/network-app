import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "@/components/button";
import { Chips } from "@/components/chips";
import { Segmented } from "@/components/segmented";
import { TextField } from "@/components/text-field";
import { colors, fonts } from "@/constants/theme";
import { fa, formatDay } from "@/utils/date";
import type { Alarm, Repeat } from "./store";

const hours = Array.from({ length: 24 }, (_, i) => i);
const minutes = Array.from({ length: 12 }, (_, i) => i * 5);
const days = Array.from({ length: 60 }, (_, i) => i);
const weekdayNames = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];
const week = [6, 0, 1, 2, 3, 4, 5]; // از شنبه

const dateFor = (offset: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date;
};

// چند روز تا آن تاریخ مانده
const offsetOf = (date: Date) => {
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.max(0, Math.round((day(date) - day(new Date())) / 86_400_000));
};

export function AlarmForm({ alarm, onSave, onClose }: { alarm?: Alarm; onSave: (alarm: Alarm) => void; onClose: () => void }) {
  const [initial] = useState(() => (alarm ? new Date(alarm.at) : new Date(Date.now() + 60 * 60 * 1000)));
  const [title, setTitle] = useState(alarm?.title ?? "");
  const [repeat, setRepeat] = useState<Repeat>(alarm?.repeat ?? "once");
  const [day, setDay] = useState(() => offsetOf(initial));
  const [weekday, setWeekday] = useState(initial.getDay());
  const [hour, setHour] = useState(initial.getHours());
  const [minute, setMinute] = useState(initial.getMinutes() - (initial.getMinutes() % 5));
  const [error, setError] = useState("");

  function handleSave() {
    // برای تکرار هفتگی، اولین روزی که همان روز هفته است
    const offset = repeat === "once" ? day : repeat === "weekly" ? (weekday - new Date().getDay() + 7) % 7 : 0;
    const at = dateFor(offset);
    at.setHours(hour, minute, 0, 0);
    if (repeat === "once" && at.getTime() <= Date.now()) return setError("این زمان گذشته است");
    onSave({ id: alarm?.id ?? String(Date.now()), title: title.trim(), at: at.toISOString(), repeat });
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable style={styles.close} onPress={onClose} hitSlop={12} accessibilityLabel="بستن">
          <Ionicons name="close" size={26} color={colors.text} />
        </Pressable>
        <TextField label="چه چیزی را یادآوری کنم؟" icon="alarm-outline" maxLength={100} value={title} onChangeText={setTitle} />

        <Text style={styles.label}>تکرار</Text>
        <View style={styles.segmented}>
          <Segmented
            value={repeat}
            onChange={setRepeat}
            options={[
              { value: "once", title: "یک‌بار" },
              { value: "daily", title: "هر روز" },
              { value: "weekly", title: "هر هفته" },
            ]}
          />
        </View>

        {repeat === "once" && (
          <>
            <Text style={styles.label}>روز</Text>
            <Chips items={days} value={day} onChange={setDay}
              label={(i) => (i === 0 ? "امروز" : i === 1 ? "فردا" : formatDay(dateFor(i)))} />
          </>
        )}
        {repeat === "weekly" && (
          <>
            <Text style={styles.label}>روز هفته</Text>
            <Chips items={week} value={weekday} onChange={setWeekday} label={(i) => weekdayNames[i]} />
          </>
        )}

        <Text style={styles.label}>ساعت</Text>
        <Chips items={hours} value={hour} onChange={setHour} label={fa} />
        <Text style={styles.label}>دقیقه</Text>
        <Chips items={minutes} value={minute} onChange={setMinute} label={fa} />

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title="ذخیره" onPress={handleSave} disabled={!title.trim()} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { padding: 20, paddingTop: 40, gap: 10 },
  close: { alignSelf: "flex-end" },
  label: { fontFamily: fonts.bold, fontSize: 13, color: colors.text, alignSelf: "flex-start", marginTop: 8 },
  segmented: { marginHorizontal: -16 },
  error: { fontFamily: fonts.regular, color: colors.danger, textAlign: "center" },
});
