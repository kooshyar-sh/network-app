import Ionicons from "@expo/vector-icons/Ionicons";
import { Redirect, router, useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { api, TOKEN_KEY } from "@/api/client";
import { colors, fonts } from "@/constants/theme";
import { Contact, getContacts } from "@/features/contacts/api";
import { ContactCard } from "@/features/contacts/contact-card";

export default function ContactsScreen() {
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const saved = await SecureStore.getItemAsync(TOKEN_KEY);
    setToken(saved);
    if (!saved) return;

    setLoading(true);
    try {
      const [list, me] = await Promise.all([
        getContacts(),
        api<{ inviteCode: string }>("/auth/me"),
      ]);
      setContacts(list);
      setInviteCode(me.inviteCode);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطای ناشناخته");
    } finally {
      setLoading(false);
    }
  }, []);

  // هر بار که به این صفحه برمی‌گردیم لیست تازه می‌شود
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (token === undefined) return null;
  if (token === null) return <Redirect href="/login" />;

  async function logout() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    router.replace("/login");
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>لیست من ({contacts.length.toLocaleString("fa-IR")})</Text>
          {inviteCode ? <Text style={styles.code} selectable>کد دعوت: {inviteCode}</Text> : null}
        </View>
        <Pressable onPress={logout} hitSlop={12} accessibilityLabel="خروج">
          <Ionicons name="log-out-outline" size={24} color={colors.danger} />
        </Pressable>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={load}
        renderItem={({ item }) => (
          <ContactCard
            contact={item}
            onPress={() => router.push({ pathname: "/contact-form", params: { id: item.id } })}
          />
        )}
        ListEmptyComponent={
          loading ? undefined : <Text style={styles.empty}>اولین نفر لیستت را اضافه کن 🌱</Text>
        }
      />

      <Pressable style={styles.fab} onPress={() => router.push("/contact-form")} accessibilityLabel="افزودن نفر">
        <Ionicons name="add" size={30} color="#FFFFFF" />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingVertical: 12 },
  headerText: { flex: 1, alignItems: "flex-start" },
  title: { fontFamily: fonts.bold, fontSize: 22, color: colors.text },
  code: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  list: { padding: 16, gap: 10, paddingBottom: 100 },
  error: { fontFamily: fonts.regular, color: colors.danger, textAlign: "center" },
  empty: { fontFamily: fonts.regular, color: colors.muted, textAlign: "center", marginTop: 60 },
  fab: {
    position: "absolute",
    end: 20,
    bottom: 32,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(15, 23, 42, 0.25)",
  },
});
