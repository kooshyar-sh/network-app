import { router } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { Button } from "@/components/button";
import { colors, fonts } from "@/constants/theme";
import { invite } from "./api";

export function ContactActions({ contactId, name }: { contactId: string; name: string }) {
  const [loading, setLoading] = useState(false);

  async function handleInvite() {
    setLoading(true);
    try {
      await invite(contactId);
      Alert.alert("ثبت شد", "نتیجه‌ی دعوت را از تب پیگیری‌ها ثبت کن");
    } catch (e) {
      Alert.alert("خطا", e instanceof Error ? e.message : "خطای ناشناخته");
    } finally {
      setLoading(false);
    }
  }

  const schedule = (type: "meeting" | "followup") =>
    router.push({ pathname: "/schedule", params: { type, contactId, name } });

  return (
    <View style={styles.box}>
      <Text style={styles.title}>مرحله‌ی بعد</Text>
      <Button title="ثبت دعوت" onPress={handleInvite} loading={loading} />
      <Button variant="secondary" title="تعیین جلسه‌ی پرزنت" onPress={() => schedule("meeting")} />
      <Button variant="secondary" title="ثبت پیگیری" onPress={() => schedule("followup")} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: 16, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 },
  title: { fontFamily: fonts.bold, fontSize: 14, color: colors.text, alignSelf: "flex-start" },
});
