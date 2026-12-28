import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { colors, fonts } from "@/constants/theme";
import { getContacts, removeContact, saveContact } from "@/features/contacts/api";
import { ContactActions } from "@/features/pipeline/contact-actions";

const emptyForm = { fullName: "", phone: "", job: "", age: "", relation: "" };

// اعداد فارسی و عربی را به انگلیسی تبدیل می‌کند
const toEnglishDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

export default function ContactFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [form, setForm] = useState(emptyForm);
  const [closeness, setCloseness] = useState(3);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(!id);

  const setField = (key: keyof typeof form) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const message = (e: unknown) => (e instanceof Error ? e.message : "خطای ناشناخته");

  // در حالت ویرایش، اطلاعات فعلی را پر کن
  useEffect(() => {
    if (!id) return;
    getContacts()
      .then((list) => {
        const found = list.find((c) => c.id === id);
        if (!found) return setError("پیدا نشد");
        setForm({
          fullName: found.fullName,
          phone: found.phone ?? "",
          job: found.job ?? "",
          age: found.age?.toString() ?? "",
          relation: found.relation ?? "",
        });
        setCloseness(found.closeness);
        setReady(true);
      })
      .catch((e) => setError(message(e)));
  }, [id]);

  async function handleSave() {
    setError("");
    setLoading(true);
    try {
      await saveContact(
        {
          fullName: form.fullName,
          phone: form.phone.trim() || null,
          job: form.job.trim() || null,
          age: form.age ? Number(toEnglishDigits(form.age)) : null,
          relation: form.relation.trim() || null,
          closeness,
        },
        id,
      );
      router.back();
    } catch (e) {
      setError(message(e));
    } finally {
      setLoading(false);
    }
  }

  function confirmDelete() {
    Alert.alert("حذف از لیست", `«${form.fullName}» حذف شود؟`, [
      { text: "انصراف", style: "cancel" },
      {
        text: "حذف",
        style: "destructive",
        onPress: () =>
          removeContact(id!)
            .then(() => router.back())
            .catch((e) => setError(message(e))),
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="بازگشت">
          <Ionicons name="arrow-forward" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>{id ? "ویرایش نفر" : "افزودن نفر"}</Text>
        {id && ready ? (
          <Pressable onPress={confirmDelete} hitSlop={12} accessibilityLabel="حذف">
            <Ionicons name="trash-outline" size={22} color={colors.danger} />
          </Pressable>
        ) : null}
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TextField label="نام و نام خانوادگی" icon="person-outline" value={form.fullName} onChangeText={setField("fullName")} />

          <Text style={styles.label}>میزان صمیمیت</Text>
          <View style={styles.scale}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable key={n} style={[styles.step, closeness === n && styles.stepActive]} onPress={() => setCloseness(n)}>
                <Text style={[styles.stepText, closeness === n && styles.stepTextActive]}>
                  {n.toLocaleString("fa-IR")}
                </Text>
              </Pressable>
            ))}
          </View>

          <TextField label="نسبت" icon="people-outline" placeholder="دوست، فامیل، همکار..." value={form.relation} onChangeText={setField("relation")} />
          <TextField label="شغل" icon="briefcase-outline" value={form.job} onChangeText={setField("job")} />
          <TextField label="سن" icon="calendar-outline" keyboardType="number-pad" maxLength={3} value={form.age} onChangeText={setField("age")} />
          <TextField label="موبایل (اختیاری)" icon="call-outline" keyboardType="phone-pad" maxLength={11} value={form.phone} onChangeText={setField("phone")} />

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title="ذخیره" onPress={handleSave} loading={loading} disabled={!ready || !form.fullName.trim()} />
          {id && ready ? <ContactActions contactId={id} name={form.fullName} /> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 20, paddingVertical: 12 },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 18, color: colors.text, textAlign: "center" },
  content: { padding: 20, gap: 8 },
  label: { fontFamily: fonts.bold, fontSize: 13, color: colors.text, marginTop: 6 },
  scale: { flexDirection: "row", gap: 8 },
  step: { flex: 1, height: 48, borderRadius: 12, borderWidth: 1.5, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  stepActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  stepText: { fontFamily: fonts.bold, fontSize: 16, color: colors.muted },
  stepTextActive: { color: "#FFFFFF" },
  error: { fontFamily: fonts.regular, color: colors.danger, textAlign: "center" },
});
