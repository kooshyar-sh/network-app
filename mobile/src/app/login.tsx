import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { api, TOKEN_KEY } from "@/api/client";
import { colors, fonts } from "@/constants/theme";

export default function LoginScreen() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<"phone" | "password" | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const canSubmit = phone.length > 0 && password.length > 0 && !loading;

  async function handleLogin() {
    if (!canSubmit) return;
    setError("");
    setLoading(true);
    try {
      const { token } = await api<{ token: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ phone, password }),
      });
      await SecureStore.setItemAsync(TOKEN_KEY, token);
      router.replace("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطای ناشناخته");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Image source={require("@/assets/images/icon.png")} style={styles.logo} />
            <Text style={styles.title}>هم‌شاخه</Text>
            <Text style={styles.subtitle}>برای ادامه وارد حساب خود شوید</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>شماره موبایل</Text>
            <View style={[styles.field, focused === "phone" && styles.fieldFocused]}>
              <Ionicons name="call-outline" size={20} color={colors.muted} />
              <TextInput
                style={styles.input}
                placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                placeholderTextColor={colors.border}
                keyboardType="phone-pad"
                maxLength={11}
                value={phone}
                onChangeText={setPhone}
                onFocus={() => setFocused("phone")}
                onBlur={() => setFocused(null)}
              />
            </View>

            <Text style={styles.label}>رمز عبور</Text>
            <View style={[styles.field, focused === "password" && styles.fieldFocused]}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.muted} />
              <TextInput
                style={styles.input}
                placeholder="رمز عبور خود را وارد کنید"
                placeholderTextColor={colors.border}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocused("password")}
                onBlur={() => setFocused(null)}
              />
              <Pressable
                onPress={() => setShowPassword((v) => !v)}
                hitSlop={12}
                accessibilityLabel={showPassword ? "پنهان کردن رمز" : "نمایش رمز"}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={22}
                  color={colors.muted}
                />
              </Pressable>
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable
              style={({ pressed }) => [
                styles.button,
                (!canSubmit || pressed) && styles.buttonDim,
              ]}
              onPress={handleLogin}
              disabled={!canSubmit}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>ورود</Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: "center", padding: 24, gap: 28 },
  header: { alignItems: "center", gap: 6 },
  logo: { width: 84, height: 84, borderRadius: 22, marginBottom: 6 },
  title: { fontFamily: fonts.bold, fontSize: 28, color: colors.primary },
  subtitle: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    gap: 8,
    boxShadow: "0 4px 16px rgba(15, 23, 42, 0.08)",
  },
  label: { fontFamily: fonts.bold, fontSize: 13, color: colors.text, marginTop: 6 },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 54,
  },
  fieldFocused: { borderColor: colors.primary },
  input: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
    textAlign: "center",
  },
  error: { fontFamily: fonts.regular, color: colors.danger, textAlign: "center" },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    height: 54,
    marginTop: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDim: { opacity: 0.6 },
  buttonText: { fontFamily: fonts.bold, fontSize: 16, color: "#FFFFFF" },
});