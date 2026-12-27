import { Redirect, router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { api, TOKEN_KEY } from "@/api/client";
import { colors, fonts } from "@/constants/theme";

export default function HomeScreen() {
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [name, setName] = useState("");

  useEffect(() => {
    SecureStore.getItemAsync(TOKEN_KEY).then(setToken);
  }, []);

  useEffect(() => {
    if (!token) return;
    api<{ fullName: string }>("/auth/me")
      .then((user) => setName(user.fullName))
      .catch(() => {});
  }, [token]);

  if (token === undefined) return null; // هنوز در حال خواندن توکن
  if (token === null) return <Redirect href="/login" />;

  async function logout() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    router.replace("/login");
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>سلام {name}</Text>
      <Pressable onPress={logout}>
        <Text style={styles.link}>خروج</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", alignItems: "center", gap: 16, backgroundColor: colors.background },
  title: { fontFamily: fonts.bold, fontSize: 24, color: colors.text },
  link: { fontFamily: fonts.regular, fontSize: 16, color: colors.danger },
});