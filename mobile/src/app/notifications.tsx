import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Linking, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { Chips } from "@/components/chips";
import { colors, fonts } from "@/constants/theme";
import { prepareNotifications, syncReminders } from "@/features/reminders";
import { AlarmForm } from "@/features/reminders/alarm-form";
import { Alarm, loadSettings, ReminderSettings, saveSettings } from "@/features/reminders/store";
import { fa, formatDateTime, formatTime } from "@/utils/date";

const toggles = [
  { key: "meetings", title: "پرزنت‌ها", hint: "یک ساعت قبل" },
  { key: "followUps", title: "پیگیری‌ها", hint: "سر وقت" },
  { key: "tasks", title: "وظایف تیم", hint: "در روز مهلت" },
] as const;

const taskHours = Array.from({ length: 16 }, (_, i) => i + 7); // ۷ تا ۲۲

const weekdayNames = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];

function describe({ at, repeat }: Alarm) {
  const date = new Date(at);
  const time = formatTime(date.getHours(), date.getMinutes());
  if (repeat === "daily") return `هر روز، ساعت ${time}`;
  if (repeat === "weekly") return `هر ${weekdayNames[date.getDay()]}، ساعت ${time}`;
  return formatDateTime(at) + (date.getTime() < Date.now() ? " (گذشته)" : "");
}

export default function NotificationsScreen() {
  const [settings, setSettings] = useState<ReminderSettings>();
  const [editing, setEditing] = useState<{ alarm?: Alarm }>(); // undefined یعنی فرم بسته است
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    loadSettings().then(setSettings);
    prepareNotifications().then(({ granted }) => setBlocked(!granted)).catch(() => {});
  }, []);

  async function update(next: ReminderSettings) {
    setSettings(next);
    try {
      await saveSettings(next);
      syncReminders();
    } catch (e) {
      Alert.alert("ذخیره نشد", e instanceof Error ? e.message : "خطای ناشناخته");
    }
  }

  function saveAlarm(alarm: Alarm) {
    if (!settings) return;
    const others = settings.alarms.filter((a) => a.id !== alarm.id);
    update({ ...settings, alarms: [...others, alarm] });
    setEditing(undefined);
  }

  const removeAlarm = (alarm: Alarm) =>
    Alert.alert("حذف یادآور", `«${alarm.title}» حذف شود؟`, [
      { text: "انصراف", style: "cancel" },
      {
        text: "حذف",
        style: "destructive",
        onPress: () => settings && update({ ...settings, alarms: settings.alarms.filter((a) => a.id !== alarm.id) }),
      },
    ]);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="بازگشت">
          <Ionicons name="arrow-forward" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>یادآورها و اعلان‌ها</Text>
      </View>

      {settings && (
        <ScrollView contentContainerStyle={styles.content}>
          {blocked && (
            <Pressable style={styles.warning} onPress={() => Linking.openSettings()}>
              <Text style={styles.warningText}>اعلان‌ها خاموش است. برای روشن کردن اینجا را بزن.</Text>
            </Pressable>
          )}

          <Text style={styles.section}>یادآورهای من</Text>
          {settings.alarms.map((alarm) => (
            <View key={alarm.id} style={[styles.card, styles.row]}>
              <Ionicons name="alarm" size={24} color={colors.primary} />
              <Pressable style={styles.body} onPress={() => setEditing({ alarm })}>
                <Text style={styles.name}>{alarm.title}</Text>
                <Text style={styles.muted}>{describe(alarm)}</Text>
              </Pressable>
              <Pressable onPress={() => removeAlarm(alarm)} hitSlop={10} accessibilityLabel="حذف">
                <Ionicons name="trash-outline" size={22} color={colors.danger} />
              </Pressable>
            </View>
          ))}
          {settings.alarms.length === 0 && <Text style={styles.muted}>هنوز یادآوری نساخته‌ای</Text>}
          <Button title="یادآور جدید" icon="add" onPress={() => setEditing({})} disabled={settings.alarms.length >= 20} />

          <Text style={styles.section}>اعلان‌های خودکار</Text>
          <View style={styles.card}>
            {toggles.map((item) => (
              <View key={item.key} style={styles.row}>
                <View style={styles.body}>
                  <Text style={styles.name}>{item.title}</Text>
                  <Text style={styles.muted}>{item.hint}</Text>
                </View>
                <Switch
                  value={settings[item.key]}
                  onValueChange={(value) => update({ ...settings, [item.key]: value })}
                  trackColor={{ true: colors.primary, false: colors.border }}
                  thumbColor="#FFFFFF"
                />
              </View>
            ))}
            {settings.tasks && (
              <>
                <Text style={styles.muted}>ساعت یادآوری وظایف</Text>
                <Chips items={taskHours} value={settings.taskHour} onChange={(taskHour) => update({ ...settings, taskHour })} label={fa} />
              </>
            )}
          </View>
        </ScrollView>
      )}

      <Modal visible={!!editing} animationType="slide" onRequestClose={() => setEditing(undefined)}>
        {editing && <AlarmForm alarm={editing.alarm} onSave={saveAlarm} onClose={() => setEditing(undefined)} />}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 20, paddingVertical: 12 },
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.text },
  content: { padding: 16, gap: 10 },
  section: { fontFamily: fonts.bold, fontSize: 15, color: colors.text, alignSelf: "flex-start", marginTop: 8 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16, gap: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  body: { flex: 1, alignItems: "flex-start", gap: 2 },
  name: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  muted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  warning: { backgroundColor: "#FEF2F2", borderRadius: 12, padding: 12 },
  warningText: { fontFamily: fonts.regular, color: colors.danger, textAlign: "center" },
});
