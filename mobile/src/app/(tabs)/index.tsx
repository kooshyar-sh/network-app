import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getMe } from "@/api/me";
import { colors, fonts } from "@/constants/theme";
import { Contact, getContacts } from "@/features/contacts/api";
import { getFollowUps, getMeetings } from "@/features/pipeline/api";
import { syncReminders } from "@/features/reminders";
import { getMyTasks, MyTask, setTaskDone } from "@/features/team/api";
import { MyTaskCard } from "@/features/team/task-cards";
import { formatDateTime, isDueToday } from "@/utils/date";

export default function HomeScreen() {
  const [name, setName] = useState("");
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [tasks, setTasks] = useState<{ id: string; title: string; time: string }[]>([]);
  const [teamTasks, setTeamTasks] = useState<MyTask[]>([]);
  const [error, setError] = useState("");

  useFocusEffect(
    useCallback(() => {
      Promise.all([getMe(), getContacts(), getMeetings(), getFollowUps(), getMyTasks()])
        .then(([me, list, meetings, followUps, myTasks]) => {
          setTeamTasks(myTasks);
          setTasks(
            [
              ...meetings
                .filter((m) => m.result === "PENDING")
                .map((m) => ({ id: m.id, title: `پرزنت ${m.contact.fullName}`, time: m.scheduledAt })),
              ...followUps.map((f) => ({ id: f.id, title: `پیگیری ${f.contact.fullName}`, time: f.dueAt })),
            ]
              .filter((t) => isDueToday(t.time))
              .sort((a, b) => a.time.localeCompare(b.time)),
          );
          setName(me.fullName);
          setContacts(list);
          setError("");
          syncReminders();
        })
        .catch((e) => setError(e.message));
    }, []),
  );

  // انجام‌نشده‌هایی که مهلتشان امروز یا گذشته است، یا مهلت ندارند
  const dueTasks = teamTasks.filter((t) => !t.doneAt && (!t.dueAt || isDueToday(t.dueAt)));

  async function completeTask(id: string) {
    try {
      await setTaskDone(id, true);
      setTeamTasks((list) => list.map((t) => (t.id === id ? { ...t, doneAt: new Date().toISOString() } : t)));
      syncReminders();
    } catch (e) {
      Alert.alert("ثبت نشد", e instanceof Error ? e.message : "خطای ناشناخته");
    }
  }

  const count = (...statuses: Contact["status"][]) =>
    contacts.filter((c) => statuses.includes(c.status)).length;

  const stats = [
    { label: "لیست", value: contacts.length },
    { label: "دعوت", value: contacts.length - count("LISTED") },
    { label: "پرزنت", value: count("PRESENTED", "FOLLOW_UP", "JOINED") },
    { label: "ورودی", value: count("JOINED") },
  ];

  // لیست از سرور به ترتیب صمیمیت می‌آید
  const suggested = contacts.filter((c) => c.status === "LISTED").slice(0, 2);

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.muted}>سلام 👋</Text>
          <Text style={styles.name}>{name}</Text>
        </View>
        <Pressable style={styles.iconButton} onPress={() => router.push("/notifications")} accessibilityLabel="یادآورها و اعلان‌ها">
          <Ionicons name="alarm-outline" size={22} color={colors.text} />
        </Pressable>
        <Pressable style={styles.iconButton} onPress={() => router.push("/settings")} accessibilityLabel="تنظیمات">
          <Ionicons name="settings-outline" size={22} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>مسیر من</Text>
          <View style={styles.stats}>
            {stats.map((s) => (
              <View key={s.label} style={styles.stat}>
                <Text style={styles.value}>{s.value.toLocaleString("fa-IR")}</Text>
                <Text style={styles.muted}>{s.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>سورت بعدی: دو نفر پیشنهادی</Text>
          {suggested.length === 0 ? (
            <Text style={styles.muted}>اول چند نفر به لیستت اضافه کن</Text>
          ) : (
            suggested.map((c) => (
              <Pressable key={c.id} style={styles.row} onPress={() => router.push({ pathname: "/contact-form", params: { id: c.id } })}>
                <Ionicons name="person-circle-outline" size={28} color={colors.primary} />
                <Text style={styles.rowText}>{c.fullName}</Text>
                <Text style={styles.muted}>صمیمیت {c.closeness.toLocaleString("fa-IR")}</Text>
              </Pressable>
            ))
          )}
        </View>

        {/* فقط وقتی وظیفه‌ای باز است نشان داده می‌شود */}
        {dueTasks.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>وظایف تیم ({dueTasks.length.toLocaleString("fa-IR")})</Text>
            {dueTasks.map((task) => (
              <MyTaskCard key={task.id} task={task} onToggle={() => completeTask(task.id)} />
            ))}
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>کارهای امروز</Text>
          {tasks.length === 0 ? (
            <Text style={styles.muted}>برای امروز کاری ثبت نشده</Text>
          ) : (
            tasks.map((t) => (
              <Pressable key={t.id} style={styles.row} onPress={() => router.push("/followups")}>
                <Ionicons name="time-outline" size={22} color={colors.primary} />
                <Text style={styles.rowText}>{t.title}</Text>
                <Text style={styles.muted}>{formatDateTime(t.time)}</Text>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 20, paddingVertical: 12 },
  headerText: { flex: 1, alignItems: "flex-start" },
  name: { fontFamily: fonts.bold, fontSize: 20, color: colors.text },
  iconButton: { width: 44, height: 44, borderRadius: 14, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" },
  content: { padding: 16, gap: 12 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16, gap: 10, alignItems: "stretch", boxShadow: "0 2px 8px rgba(15, 23, 42, 0.06)" },
  cardTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.text, alignSelf: "flex-start" },
  stats: { flexDirection: "row" },
  stat: { flex: 1, alignItems: "center" },
  value: { fontFamily: fonts.bold, fontSize: 24, color: colors.primary },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  rowText: { flex: 1, fontFamily: fonts.regular, color: colors.text },
  muted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  error: { fontFamily: fonts.regular, color: colors.danger, textAlign: "center" },
});
