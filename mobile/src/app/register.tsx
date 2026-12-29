import { Link, router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { authenticate } from "@/api/auth";
import { AuthLayout } from "@/components/auth-layout";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { colors, fonts } from "@/constants/theme";

export default function RegisterScreen() {
  const [form, setForm] = useState({ fullName: "", phone: "", password: "", inviteCode: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const setField = (key: keyof typeof form) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  async function handleRegister() {
    setError("");
    setLoading(true);
    try {
      await authenticate("/auth/register", {
        ...form,
        inviteCode: form.inviteCode.trim() || undefined,
      });
      router.replace("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطای ناشناخته");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout subtitle="حساب جدید بسازید">
      <TextField
        label="نام و نام خانوادگی"
        icon="person-outline"
        placeholder="مثلاً علی رضایی"
        value={form.fullName}
        onChangeText={setField("fullName")}
      />
      <TextField
        label="شماره موبایل"
        icon="call-outline"
        placeholder="۰۹۱۲۳۴۵۶۷۸۹"
        keyboardType="phone-pad"
        maxLength={11}
        value={form.phone}
        onChangeText={setField("phone")}
      />
      <TextField
        label="رمز عبور"
        icon="lock-closed-outline"
        placeholder="حداقل ۸ نویسه"
        isPassword
        value={form.password}
        onChangeText={setField("password")}
      />
      <TextField
        label="کد معرف (اختیاری)"
        icon="people-outline"
        placeholder="کد بالاسری شما"
        autoCapitalize="characters"
        maxLength={12}
        value={form.inviteCode}
        onChangeText={setField("inviteCode")}
      />
      <Text style={styles.hint}>
        معرف و بالادستی‌هایت آمار فعالیتت را می‌بینند، نه اسم و شماره‌ی افراد لیستت را.
      </Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button
        title="ثبت‌نام"
        onPress={handleRegister}
        loading={loading}
        disabled={!form.fullName || !form.phone || !form.password}
      />
      <Link href="/login" replace style={styles.link}>
        حساب دارید؟ وارد شوید
      </Link>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  error: { fontFamily: fonts.regular, color: colors.danger, textAlign: "center" },
  hint: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, textAlign: "center" },
  link: { fontFamily: fonts.bold, color: colors.primary, textAlign: "center", marginTop: 12 },
});
