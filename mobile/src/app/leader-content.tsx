import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Alert, FlatList, KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { colors, fonts } from "@/constants/theme";
import {
  ContentKind,
  getMyObjections,
  getMyTrainings,
  MyObjection,
  MyTraining,
  removeContent,
  saveContent,
} from "@/features/library/api";
import { KindSwitch } from "@/features/library/kind-switch";

type Form = { id?: string; title: string; body: string; order: string };

const message = (e: unknown) => (e instanceof Error ? e.message : "خطای ناشناخته");

// ارقام فارسی و عربی را به انگلیسی تبدیل می‌کند
const toEnDigits = (text: string) =>
  text.replace(/[۰-۹٠-٩]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d) >= 0 ? "۰۱۲۳۴۵۶۷۸۹".indexOf(d) : "٠١٢٣٤٥٦٧٨٩".indexOf(d)));

export default function LeaderContentScreen() {
  const [kind, setKind] = useState<ContentKind>("trainings");
  const [trainings, setTrainings] = useState<MyTraining[]>([]);
  const [objections, setObjections] = useState<MyObjection[]>([]);
  const [form, setForm] = useState<Form>();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [t, o] = await Promise.all([getMyTrainings(), getMyObjections()]);
      setTrainings(t);
      setObjections(o);
      setError("");
    } catch (e) {
      setError(message(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const isTrainings = kind === "trainings";
  const items: (MyTraining | MyObjection)[] = isTrainings ? trainings : objections;

  function openForm(item?: MyTraining | MyObjection) {
    setError("");
    if (!item) {
      const next = Math.max(0, ...trainings.map((t) => t.sortOrder)) + 1;
      setForm({ title: "", body: "", order: String(next) });
    } else if ("title" in item) {
      setForm({ id: item.id, title: item.title, body: item.description, order: String(item.sortOrder) });
    } else {
      setForm({ id: item.id, title: item.question, body: item.answer, order: "" });
    }
  }

  async function handleSave() {
    if (!form) return;
    setError("");
    setSaving(true);
    try {
      const body = isTrainings
        ? { title: form.title, description: form.body, sortOrder: Number(toEnDigits(form.order)) || 0 }
        : { question: form.title, answer: form.body };
      await saveContent(kind, body, form.id);
      setForm(undefined);
      await load();
    } catch (e) {
      setError(message(e));
    } finally {
      setSaving(false);
    }
  }

  function confirmRemove(id: string) {
    Alert.alert("حذف", "این مورد برای همه‌ی تیم حذف شود؟", [
      { text: "انصراف", style: "cancel" },
      {
        text: "حذف",
        style: "destructive",
        onPress: () => removeContent(kind, id).then(load).catch((e) => setError(message(e))),
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="بازگشت">
          <Ionicons name="arrow-forward" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>محتوای من</Text>
      </View>

      <KindSwitch value={kind} onChange={setKind} />

      {error && !form ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>هنوز چیزی ننوشته‌ای</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Pressable style={styles.cardBody} onPress={() => openForm(item)}>
              <Text style={styles.cardTitle}>{"title" in item ? item.title : item.question}</Text>
              <Text style={styles.muted} numberOfLines={2}>
                {"title" in item ? item.description : item.answer}
              </Text>
            </Pressable>
            <Pressable onPress={() => confirmRemove(item.id)} hitSlop={10} accessibilityLabel="حذف">
              <Ionicons name="trash-outline" size={22} color={colors.danger} />
            </Pressable>
          </View>
        )}
      />

      <View style={styles.footer}>
        <Button title={isTrainings ? "آموزش جدید" : "پاسخ جدید"} onPress={() => openForm()} />
      </View>

      <Modal visible={!!form} animationType="slide" onRequestClose={() => setForm(undefined)}>
        <KeyboardAvoidingView style={styles.modal} behavior="padding">
          {form && (
            <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
              <Pressable style={styles.close} onPress={() => setForm(undefined)} hitSlop={12} accessibilityLabel="بستن">
                <Ionicons name="close" size={26} color={colors.text} />
              </Pressable>
              <TextField
                label={isTrainings ? "عنوان آموزش" : "اعتراض"}
                icon={isTrainings ? "book-outline" : "help-circle-outline"}
                maxLength={isTrainings ? 150 : 255}
                value={form.title}
                onChangeText={(title) => setForm({ ...form, title })}
              />
              <TextField
                label={isTrainings ? "توضیحات" : "پاسخ پیشنهادی"}
                icon="document-text-outline"
                multiline
                autoCorrect
                value={form.body}
                onChangeText={(body) => setForm({ ...form, body })}
              />
              {isTrainings && (
                <TextField
                  label="ترتیب نمایش"
                  icon="swap-vertical-outline"
                  keyboardType="number-pad"
                  maxLength={4}
                  value={form.order}
                  onChangeText={(order) => setForm({ ...form, order })}
                />
              )}
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <Button
                title="ذخیره"
                onPress={handleSave}
                loading={saving}
                disabled={form.title.trim().length < 2 || form.body.trim().length < 2}
              />
            </ScrollView>
          )}
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 20, paddingVertical: 12 },
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.text },
  list: { padding: 16, gap: 10 },
  card: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#FFFFFF", borderRadius: 14, padding: 14 },
  cardBody: { flex: 1, gap: 4, alignItems: "flex-start" },
  cardTitle: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  muted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  empty: { fontFamily: fonts.regular, color: colors.muted, textAlign: "center", marginTop: 60 },
  error: { fontFamily: fonts.regular, color: colors.danger, textAlign: "center", marginTop: 8 },
  footer: { paddingHorizontal: 16, paddingBottom: 12 },
  modal: { flex: 1, backgroundColor: "#FFFFFF" },
  form: { padding: 20, paddingTop: 40, gap: 8 },
  close: { alignSelf: "flex-end" },
});
