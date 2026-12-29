import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "@/constants/theme";
import { fa, formatDay } from "@/utils/date";
import type { MyTask, TeamTask } from "./api";

const dueText = (dueAt: string | null) => (dueAt ? `مهلت: ${formatDay(new Date(dueAt))}` : "بدون مهلت");

export function MyTaskCard({ task, onToggle }: { task: MyTask; onToggle: () => void }) {
  const done = !!task.doneAt;
  const late = !done && !!task.dueAt && new Date(task.dueAt) < new Date();

  return (
    <View style={styles.card}>
      <Pressable onPress={onToggle} hitSlop={10} accessibilityRole="checkbox" accessibilityState={{ checked: done }}>
        <Ionicons name={done ? "checkmark-circle" : "ellipse-outline"} size={28} color={done ? colors.primary : colors.border} />
      </Pressable>
      <View style={styles.body}>
        <Text style={styles.title}>{task.title}</Text>
        {task.description ? <Text style={styles.text}>{task.description}</Text> : null}
        <Text style={[styles.muted, late && styles.late]}>
          از {task.creatorName} · {dueText(task.dueAt)}
        </Text>
      </View>
    </View>
  );
}

export function TeamTaskCard({ task, open, onPress, onRemove }: { task: TeamTask; open: boolean; onPress: () => void; onRemove: () => void }) {
  const done = task.assignees.filter((a) => a.doneAt).length;

  return (
    <View style={styles.card}>
      <Pressable style={styles.body} onPress={onPress}>
        <Text style={styles.title}>{task.title}</Text>
        {open && task.description ? <Text style={styles.text}>{task.description}</Text> : null}
        <Text style={styles.muted}>
          {fa(done)} از {fa(task.assignees.length)} انجام داده‌اند · {dueText(task.dueAt)}
        </Text>
        {open &&
          task.assignees.map((a) => (
            <View key={a.userId} style={styles.person}>
              <Ionicons name={a.doneAt ? "checkmark-circle" : "time-outline"} size={18} color={a.doneAt ? colors.primary : colors.muted} />
              <Text style={styles.text}>{a.fullName}</Text>
            </View>
          ))}
      </Pressable>
      <Pressable onPress={onRemove} hitSlop={10} accessibilityLabel="حذف وظیفه">
        <Ionicons name="trash-outline" size={22} color={colors.danger} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "flex-start", gap: 12, backgroundColor: "#FFFFFF", borderRadius: 14, padding: 14 },
  body: { flex: 1, gap: 6, alignItems: "flex-start" },
  title: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  text: { fontFamily: fonts.regular, fontSize: 13, color: colors.text },
  muted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  late: { color: colors.danger },
  person: { flexDirection: "row", alignItems: "center", gap: 6 },
});
