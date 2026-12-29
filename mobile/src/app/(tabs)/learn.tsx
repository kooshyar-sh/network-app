import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getMe } from "@/api/me";
import { colors, fonts } from "@/constants/theme";
import {
  ContentKind,
  getObjections,
  getTrainings,
  Objection,
  setTrainingDone,
  Training,
} from "@/features/library/api";
import { KindSwitch } from "@/features/library/kind-switch";

const message = (e: unknown) => (e instanceof Error ? e.message : "خطای ناشناخته");

export default function LearnScreen() {
  const [kind, setKind] = useState<ContentKind>("trainings");
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [objections, setObjections] = useState<Objection[]>([]);
  const [isLeader, setIsLeader] = useState(false);
  const [openId, setOpenId] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [me, t, o] = await Promise.all([getMe(), getTrainings(), getObjections()]);
      setIsLeader(me.isLeader);
      setTrainings(t);
      setObjections(o);
      setError("");
    } catch (e) {
      setError(message(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function toggleDone(item: Training) {
    const update = (done: boolean) =>
      setTrainings((list) => list.map((t) => (t.id === item.id ? { ...t, done } : t)));
    update(!item.done); // اول ظاهر را عوض می‌کنیم
    try {
      await setTrainingDone(item.id, !item.done);
    } catch (e) {
      update(item.done); // اگر ثبت نشد برمی‌گردانیم
      Alert.alert("ثبت نشد", message(e));
    }
  }

  const isTrainings = kind === "trainings";
  const query = search.trim();
  const items: (Training | Objection)[] = isTrainings
    ? trainings
    : objections.filter((o) => o.question.includes(query) || o.answer.includes(query));
  const doneCount = trainings.filter((t) => t.done).length;
  const toFa = (n: number) => n.toLocaleString("fa-IR");

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>آموزش</Text>
        {isLeader && (
          <Pressable style={styles.manage} onPress={() => router.push("/leader-content")}>
            <Ionicons name="create-outline" size={18} color={colors.primary} />
            <Text style={styles.manageText}>محتوای من</Text>
          </Pressable>
        )}
      </View>

      <KindSwitch value={kind} onChange={setKind} />

      {isTrainings && trainings.length > 0 && (
        <View style={styles.progressBox}>
          <Text style={styles.muted}>
            {toFa(doneCount)} از {toFa(trainings.length)} انجام شده
          </Text>
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${(doneCount / trainings.length) * 100}%` }]} />
          </View>
        </View>
      )}

      {!isTrainings && objections.length > 0 && (
        <TextInput
          style={styles.search}
          placeholder="جست‌وجوی اعتراض..."
          placeholderTextColor={colors.muted}
          value={search}
          onChangeText={setSearch}
        />
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={load}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          loading ? undefined : (
            <Text style={styles.empty}>
              {query && !isTrainings
                ? "موردی پیدا نشد"
                : "هنوز محتوایی از لیدر تیمت نیست.\nاگر کد معرف داری، در تنظیمات واردش کن."}
            </Text>
          )
        }
        renderItem={({ item, index }) => {
          const open = openId === item.id;
          return (
            <View style={styles.group}>
              {item.leaderName !== items[index - 1]?.leaderName && (
                <Text style={styles.leader}>از {item.leaderName}</Text>
              )}
              <View style={styles.card}>
                {"done" in item && (
                  <Pressable
                    onPress={() => toggleDone(item)}
                    hitSlop={10}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: item.done }}
                  >
                    <Ionicons
                      name={item.done ? "checkmark-circle" : "ellipse-outline"}
                      size={28}
                      color={item.done ? colors.primary : colors.border}
                    />
                  </Pressable>
                )}
                <Pressable style={styles.body} onPress={() => setOpenId(open ? "" : item.id)}>
                  <Text style={styles.cardTitle}>{"title" in item ? item.title : item.question}</Text>
                  {open && <Text style={styles.text}>{"title" in item ? item.description : item.answer}</Text>}
                </Pressable>
                <Ionicons name={open ? "chevron-up" : "chevron-down"} size={18} color={colors.muted} />
              </View>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingVertical: 12 },
  title: { fontFamily: fonts.bold, fontSize: 22, color: colors.text },
  manage: { flexDirection: "row", alignItems: "center", gap: 6 },
  manageText: { fontFamily: fonts.bold, color: colors.primary },
  progressBox: { paddingHorizontal: 16, paddingTop: 12, gap: 6, alignItems: "flex-start" },
  track: { alignSelf: "stretch", flexDirection: "row", height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: "hidden" },
  bar: { backgroundColor: colors.primary },
  search: { marginHorizontal: 16, marginTop: 12, paddingHorizontal: 14, height: 48, borderRadius: 12, borderWidth: 1.5, borderColor: colors.border, backgroundColor: "#FFFFFF", fontFamily: fonts.regular, color: colors.text },
  list: { padding: 16, gap: 10 },
  group: { gap: 8 },
  leader: { fontFamily: fonts.bold, fontSize: 13, color: colors.muted, alignSelf: "flex-start" },
  card: { flexDirection: "row", alignItems: "flex-start", gap: 10, backgroundColor: "#FFFFFF", borderRadius: 14, padding: 14 },
  body: { flex: 1, gap: 8, alignItems: "flex-start" },
  cardTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  text: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 26, color: colors.text },
  muted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  error: { fontFamily: fonts.regular, color: colors.danger, textAlign: "center", marginTop: 8 },
  empty: { fontFamily: fonts.regular, color: colors.muted, textAlign: "center", marginTop: 60, lineHeight: 26 },
});
