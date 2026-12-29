import Ionicons from "@expo/vector-icons/Ionicons";
import { File } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Image, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "@/api/client";
import { getMe } from "@/api/me";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { colors, fonts } from "@/constants/theme";

type LeaderRequest = { status: "PENDING" | "APPROVED" | "REJECTED"; adminNote: string | null };
type State = { isLeader: boolean; request: LeaderRequest | null };

const emptyForm = { companyName: "", marketerCode: "", rankTitle: "", contactPhone: "" };

export default function LeaderRequestScreen() {
  const [state, setState] = useState<State>();
  const [form, setForm] = useState(emptyForm);
  const [imageUri, setImageUri] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const setField = (key: keyof typeof form) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const message = (e: unknown) => (e instanceof Error ? e.message : "خطای ناشناخته");

  const load = useCallback(async () => {
    try {
      const [me, request] = await Promise.all([
        getMe(),
        api<LeaderRequest | null>("/leader-requests/me"),
      ]);
      setState({ isLeader: me.isLeader, request });
    } catch (e) {
      setError(message(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.5, // حجم کمتر برای آپلود
    });
    if (!result.canceled) setImageUri(result.assets[0].uri);
  }

  async function handleSend() {
    setError("");
    setLoading(true);
    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => body.append(key, value.trim()));
      body.append("proof", new File(imageUri) as unknown as Blob);
      await api("/leader-requests", { method: "POST", body });
      await load();
    } catch (e) {
      setError(message(e));
    } finally {
      setLoading(false);
    }
  }

  const complete = Object.values(form).every((v) => v.trim()) && imageUri;
  const waiting = state?.request?.status === "PENDING";

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="بازگشت">
          <Ionicons name="arrow-forward" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>درخواست پنل لیدری</Text>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {!state ? (
            <Text style={styles.muted}>{error || "کمی صبر کنید..."}</Text>
          ) : state.isLeader ? (
            <Text style={styles.status}>✅ شما لیدر تأیید شده‌اید</Text>
          ) : waiting ? (
            <Text style={styles.status}>⏳ درخواست شما در حال بررسی است. برای تأیید با شما تماس می‌گیریم.</Text>
          ) : (
            <>
              {state.request?.status === "REJECTED" && (
                <Text style={styles.error}>درخواست قبلی رد شد: {state.request.adminNote}</Text>
              )}
              <TextField label="نام شرکت" icon="business-outline" value={form.companyName} onChangeText={setField("companyName")} />
              <TextField label="کد بازاریابی" icon="card-outline" value={form.marketerCode} onChangeText={setField("marketerCode")} />
              <TextField label="رتبه در شرکت" icon="ribbon-outline" value={form.rankTitle} onChangeText={setField("rankTitle")} />
              <TextField label="شماره تماس" icon="call-outline" keyboardType="phone-pad" maxLength={11} value={form.contactPhone} onChangeText={setField("contactPhone")} />

              <Pressable style={styles.picker} onPress={pickImage}>
                {imageUri ? (
                  <Image source={{ uri: imageUri }} style={styles.preview} resizeMode="contain" />
                ) : (
                  <>
                    <Ionicons name="image-outline" size={32} color={colors.primary} />
                    <Text style={styles.muted}>تصویر کارت یا صفحه‌ی پنل شرکت</Text>
                  </>
                )}
              </Pressable>
              <Text style={styles.muted}>این تصویر فقط برای تأیید هویت است و بعد از بررسی پاک می‌شود.</Text>

              {error ? <Text style={styles.error}>{error}</Text> : null}
              <Button title="ارسال درخواست" onPress={handleSend} loading={loading} disabled={!complete} />
            </>
          )}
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
  content: { padding: 20, gap: 8 },
  picker: { marginTop: 12, minHeight: 150, borderWidth: 1.5, borderStyle: "dashed", borderColor: colors.primary, borderRadius: 14, alignItems: "center", justifyContent: "center", gap: 8, padding: 8 },
  preview: { width: "100%", height: 200 },
  status: { fontFamily: fonts.bold, fontSize: 16, color: colors.text, textAlign: "center", marginTop: 40 },
  muted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, textAlign: "center" },
  error: { fontFamily: fonts.regular, color: colors.danger, textAlign: "center" },
});
