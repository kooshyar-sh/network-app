import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, fonts } from "@/constants/theme";
import {
  completeFollowUp, FollowUp, getFollowUps, getInvitations, getMeetings,
  Invitation, Meeting, setInvitationResult, setMeetingResult,
} from "@/features/pipeline/api";
import { TaskCard } from "@/features/pipeline/task-card";
import { syncReminders } from "@/features/reminders";
import { fa, formatDateTime } from "@/utils/date";

const tabs = ["دعوت‌ها", "جلسه‌ها", "پیگیری‌ها"];

export default function FollowUpsScreen() {
  const [tab, setTab] = useState(0);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);

  const fail = (e: unknown) => Alert.alert("خطا", e instanceof Error ? e.message : "خطای ناشناخته");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [i, m, f] = await Promise.all([getInvitations(), getMeetings(), getFollowUps()]);
      setInvitations(i.filter((x) => x.result === "PENDING"));
      setMeetings(m.filter((x) => x.result === "PENDING"));
      setFollowUps(f);
      syncReminders();
    } catch (e) {
      fail(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const schedule = (type: "meeting" | "followup", item: Invitation | Meeting) =>
    router.push({ pathname: "/schedule", params: { type, contactId: item.contactId, name: item.contact.fullName } });

  async function answer(item: Invitation, result: Invitation["result"]) {
    try {
      await setInvitationResult(item.id, result);
      if (result === "ACCEPTED") schedule("meeting", item);
      else await load();
    } catch (e) {
      fail(e);
    }
  }

  async function finish(item: Meeting, result: Meeting["result"]) {
    try {
      await setMeetingResult(item.id, result);
      if (result === "NEEDS_FOLLOW_UP") schedule("followup", item);
      else await load();
    } catch (e) {
      fail(e);
    }
  }

  const counts = [invitations.length, meetings.length, followUps.length];

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <View style={styles.tabs}>
        {tabs.map((label, i) => (
          <Pressable key={label} style={[styles.tab, tab === i && styles.tabActive]} onPress={() => setTab(i)}>
            <Text style={[styles.tabText, tab === i && styles.tabTextActive]}>
              {label} ({fa(counts[i])})
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.list} refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}>
        {tab === 0 && invitations.map((i) => (
          <TaskCard key={i.id} title={i.contact.fullName} subtitle={`دور ${fa(i.round)} سورت`}
            actions={[
              { label: "قبول کرد", onPress: () => answer(i, "ACCEPTED") },
              { label: "رد کرد", onPress: () => answer(i, "DECLINED") },
              { label: "جواب نداد", onPress: () => answer(i, "NO_ANSWER") },
            ]} />
        ))}
        {tab === 1 && meetings.map((m) => (
          <TaskCard key={m.id} title={m.contact.fullName} subtitle={formatDateTime(m.scheduledAt)}
            actions={[
              { label: "ورودی شد", onPress: () => finish(m, "JOINED") },
              { label: "نیاز به پیگیری", onPress: () => finish(m, "NEEDS_FOLLOW_UP") },
              { label: "رد کرد", onPress: () => finish(m, "REJECTED") },
              { label: "نیامد", onPress: () => finish(m, "NO_SHOW") },
            ]} />
        ))}
        {tab === 2 && followUps.map((f) => (
          <TaskCard key={f.id} title={f.contact.fullName}
            subtitle={[formatDateTime(f.dueAt), f.scenario].filter(Boolean).join("\n")}
            actions={[{ label: "انجام شد", onPress: () => completeFollowUp(f.id).then(load).catch(fail) }]} />
        ))}
        {!loading && counts[tab] === 0 && <Text style={styles.empty}>فعلاً چیزی اینجا نیست</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  tabs: { flexDirection: "row", gap: 8, padding: 16 },
  tab: { flex: 1, borderRadius: 12, paddingVertical: 10, alignItems: "center", backgroundColor: "#FFFFFF" },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontFamily: fonts.bold, fontSize: 12, color: colors.muted },
  tabTextActive: { color: "#FFFFFF" },
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 10 },
  empty: { fontFamily: fonts.regular, color: colors.muted, textAlign: "center", marginTop: 60 },
});
