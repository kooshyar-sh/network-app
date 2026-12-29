import { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { api } from "@/api/client";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { colors, fonts } from "@/constants/theme";

type Sponsor = { fullName: string } | null;

export function SponsorCard() {
  const [sponsor, setSponsor] = useState<Sponsor>(); // undefined یعنی هنوز نمی‌دانیم
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api<Sponsor>("/sponsor").then(setSponsor).catch(() => {});
  }, []);

  async function save() {
    setLoading(true);
    try {
      setSponsor(
        await api<Sponsor>("/sponsor", { method: "POST", body: JSON.stringify({ inviteCode: code.trim() }) }),
      );
    } catch (e) {
      Alert.alert("خطا", e instanceof Error ? e.message : "خطای ناشناخته");
    } finally {
      setLoading(false);
    }
  }

  // ثبت معرف برگشت‌پذیر نیست، پس تأیید می‌گیریم
  const confirm = () =>
    Alert.alert("ثبت معرف", "معرف و بالادستی‌هایت آمار فعالیتت را می‌بینند، نه اسم و شماره‌ی افراد لیستت را. معرف فقط یک بار ثبت می‌شود و قابل تغییر نیست. ادامه می‌دهی؟", [
      { text: "انصراف", style: "cancel" },
      { text: "ثبت", onPress: save },
    ]);

  if (sponsor === undefined) return null;

  return (
    <View style={styles.card}>
      {sponsor ? (
        <Text style={styles.text}>معرف شما: {sponsor.fullName}</Text>
      ) : (
        <>
          <TextField label="کد معرف داری؟" icon="people-outline" autoCapitalize="characters" maxLength={12} value={code} onChangeText={setCode} />
          <Button title="ثبت معرف" onPress={confirm} loading={loading} disabled={!code.trim()} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16 },
  text: { fontFamily: fonts.regular, color: colors.text, alignSelf: "flex-start" },
});
