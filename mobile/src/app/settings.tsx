import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { TOKEN_KEY } from "@/api/client";
import { getMe, Me } from "@/api/me";
import { Button } from "@/components/button";
import { LeaderButton } from "@/components/leader-button";
import { colors, fonts } from "@/constants/theme";
import { cancelReminders } from "@/features/reminders";
import { SponsorCard } from "@/features/sponsor/sponsor-card";

export default function SettingsScreen() {
  const [me, setMe] = useState<Me>();

  // بعد از برگشت از صفحه‌ی درخواست، وضعیت تازه می‌شود
  useFocusEffect(
    useCallback(() => {
      getMe().then(setMe).catch(() => {});
    }, []),
  );

  async function logout() {
    await cancelReminders();
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    router.dismissAll();
    router.replace("/login");
  }

  const confirmLogout = () =>
    Alert.alert("خروج از حساب", "مطمئنی می‌خواهی خارج شوی؟", [
      { text: "انصراف", style: "cancel" },
      { text: "خروج", style: "destructive", onPress: logout },
    ]);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="بازگشت">
          <Ionicons name="arrow-forward" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>تنظیمات</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {me ? (
          <View style={styles.profile}>
            <View style={styles.avatar}>
              <Text style={styles.letter}>{me.fullName.trim().charAt(0)}</Text>
            </View>
            <Text style={styles.name}>{me.fullName}</Text>
            <Text style={styles.text}>{me.phone}</Text>
            <View style={styles.code}>
              <Text style={styles.codeLabel}>کد معرف من</Text>
              <Text style={styles.codeValue} selectable>{me.inviteCode}</Text>
            </View>
          </View>
        ) : null}

        {me && (
          <LeaderButton
            active={me.isLeader}
            onPress={() => router.push(me.isLeader ? "/leader-content" : "/leader-request")}
          />
        )}

        <SponsorCard />

        <Button title="خروج از حساب" variant="danger" icon="log-out-outline" onPress={confirmLogout} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 20, paddingVertical: 12 },
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.text },
  content: { padding: 20, gap: 16 },
  profile: { backgroundColor: "#FFFFFF", borderRadius: 20, padding: 20, gap: 4, alignItems: "center", boxShadow: "0 2px 10px rgba(15, 23, 42, 0.06)" },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  letter: { fontFamily: fonts.bold, fontSize: 28, color: "#FFFFFF" },
  name: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
  text: { fontFamily: fonts.regular, color: colors.muted },
  code: { marginTop: 10, alignSelf: "stretch", flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#F0FDFA", borderRadius: 12, padding: 12 },
  codeLabel: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  codeValue: { fontFamily: fonts.bold, fontSize: 16, color: colors.primary, letterSpacing: 2 },
});
