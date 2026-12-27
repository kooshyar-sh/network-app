import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { TOKEN_KEY } from "@/api/client";
import { getMe, Me } from "@/api/me";
import { Button } from "@/components/button";
import { colors, fonts } from "@/constants/theme";

export default function SettingsScreen() {
  const [me, setMe] = useState<Me>();

  useEffect(() => {
    getMe().then(setMe).catch(() => {});
  }, []);

  async function logout() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    router.dismissAll();
    router.replace("/login");
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="بازگشت">
          <Ionicons name="arrow-forward" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>تنظیمات</Text>
      </View>

      {me ? (
        <View style={styles.card}>
          <Text style={styles.name}>{me.fullName}</Text>
          <Text style={styles.text}>{me.phone}</Text>
          <Text style={styles.text} selectable>کد معرف: {me.inviteCode}</Text>
        </View>
      ) : null}

      <Button title="خروج از حساب" onPress={logout} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, gap: 12, backgroundColor: colors.background },
  header: { flexDirection: "row", alignItems: "center", gap: 14 },
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.text },
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16, gap: 6, alignItems: "flex-start" },
  name: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
  text: { fontFamily: fonts.regular, color: colors.muted },
});
