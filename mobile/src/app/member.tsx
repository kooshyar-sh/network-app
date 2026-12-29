import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { colors, fonts } from "@/constants/theme";
import { getMemberStats, MemberStats } from "@/features/team/api";
import { fa, formatDay } from "@/utils/date";

// «امروز»، «دیروز» یا «۵ روز پیش»
function ago(iso: string | null) {
  if (!iso) return "هنوز فعالیتی ندارد";
  const day = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((day(new Date()) - day(new Date(iso))) / 86_400_000);
  if (days <= 0) return "امروز";
  return days === 1 ? "دیروز" : `${fa(days)} روز پیش`;
}

export default function MemberScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [stats, setStats] = useState<MemberStats>();
  const [error, setError] = useState("");

  useEffect(() => {
    getMemberStats(id)
      .then(setStats)
      .catch((e) => setError(e instanceof Error ? e.message : "خطای ناشناخته"));
  }, [id]);

  const cards = stats
    ? [
        { label: "افراد لیست", value: fa(stats.contacts) },
        { label: "دعوت", value: fa(stats.invitations) },
        { label: "پرزنت", value: fa(stats.presentations) },
        { label: "پیگیری", value: fa(stats.followUps) },
      ]
    : [];

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="بازگشت">
          <Ionicons name="arrow-forward" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>{stats?.fullName ?? "عضو تیم"}</Text>
      </View>

      {!stats ? (
        <Text style={styles.muted}>{error || "کمی صبر کنید..."}</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.info}>عضویت: {formatDay(new Date(stats.joinedAt))}</Text>
          <Text style={styles.info}>آخرین فعالیت: {ago(stats.lastActivity)}</Text>

          <View style={styles.grid}>
            {cards.map((card) => (
              <View key={card.label} style={styles.card}>
                <Text style={styles.value}>{card.value}</Text>
                <Text style={styles.muted}>{card.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.wide}>
            <Text style={styles.info}>
              آموزش‌ها: {fa(stats.trainingsDone)} از {fa(stats.trainingsTotal)}
            </Text>
            <View style={styles.track}>
              <View style={[styles.bar, { width: `${stats.trainingsTotal ? (stats.trainingsDone / stats.trainingsTotal) * 100 : 0}%` }]} />
            </View>
          </View>

          <Button title="دادن وظیفه" onPress={() => router.push({ pathname: "/task-form", params: { memberId: id } })} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 20, paddingVertical: 12 },
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.text },
  content: { padding: 16, gap: 10 },
  info: { fontFamily: fonts.regular, color: colors.text, alignSelf: "flex-start" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 8 },
  card: { flexGrow: 1, flexBasis: "45%", backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16, alignItems: "center", gap: 4 },
  value: { fontFamily: fonts.bold, fontSize: 28, color: colors.primary },
  muted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, textAlign: "center" },
  wide: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16, gap: 8 },
  track: { flexDirection: "row", height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: "hidden" },
  bar: { backgroundColor: colors.primary },
});
