import { Link, router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { authenticate } from "@/api/auth";
import { AuthLayout } from "@/components/auth-layout";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { colors, fonts } from "@/constants/theme";

export default function LoginScreen() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError("");
    setLoading(true);
    try {
      await authenticate("/auth/login", { phone, password });
      router.replace("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطای ناشناخته");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout subtitle="برای ادامه وارد حساب خود شوید">
      <TextField
        label="شماره موبایل"
        icon="call-outline"
        placeholder="۰۹۱۲۳۴۵۶۷۸۹"
        keyboardType="phone-pad"
        maxLength={11}
        value={phone}
        onChangeText={setPhone}
      />
      <TextField
        label="رمز عبور"
        icon="lock-closed-outline"
        placeholder="رمز عبور"
        isPassword
        value={password}
        onChangeText={setPassword}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button
        title="ورود"
        onPress={handleLogin}
        loading={loading}
        disabled={!phone || !password}
      />
      <Link href="/register" replace style={styles.link}>
        حساب ندارید؟ ثبت‌نام کنید
      </Link>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  error: { fontFamily: fonts.regular, color: colors.danger, textAlign: "center" },
  link: { fontFamily: fonts.bold, color: colors.primary, textAlign: "center", marginTop: 12 },
});
