import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getMe, Me } from "@/api/me";
import { Button } from "@/components/button";
import { Segmented } from "@/components/segmented";
import { colors, fonts } from "@/constants/theme";
import { getMyTasks, getTeamTasks, getTree, Member, MyTask, removeTask, setTaskDone, TeamTask } from "@/features/team/api";
import { Genealogy } from "@/features/team/genealogy";
import { syncReminders } from "@/features/reminders";
import { MyTaskCard, TeamTaskCard } from "@/features/team/task-cards";
import { fa } from "@/utils/date";

type TeamView = "tree" | "mine" | "team";

const message = (e: unknown) => (e instanceof Error ? e.message : "خطای ناشناخته");

export default function TeamScreen() {
  const [view, setView] = useState<TeamView>("tree");
  const [me, setMe] = useState<Me>();
  const [members, setMembers] = useState<Member[]>([]);
  const [myTasks, setMyTasks] = useState<MyTask[]>([]);
  const [teamTasks, setTeamTasks] = useState<TeamTask[]>([]);
  const [openId, setOpenId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [user, tree, mine, team] = await Promise.all([getMe(), getTree(), getMyTasks(), getTeamTasks()]);
      setMe(user);
      setMembers(tree);
      setMyTasks(mine);
      setTeamTasks(team);
      syncReminders();
      setError("");
    } catch (e) {
      setError(message(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function toggle(task: MyTask) {
    try {
      await setTaskDone(task.id, !task.doneAt);
      await load();
    } catch (e) {
      Alert.alert("ثبت نشد", message(e));
    }
  }

  function confirmRemove(id: string) {
    Alert.alert("حذف وظیفه", "این وظیفه برای همه حذف شود؟", [
      { text: "انصراف", style: "cancel" },
      { text: "حذف", style: "destructive", onPress: () => removeTask(id).then(load).catch((e) => setError(message(e))) },
    ]);
  }

  const pending = myTasks.filter((t) => !t.doneAt).length;
  const direct = members.filter((m) => m.depth === 1).length;

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <Text style={styles.title}>تیم من</Text>
      <Segmented
        value={view}
        onChange={setView}
        options={[
          { value: "tree", title: "ژنولوژی" },
          { value: "mine", title: pending ? `وظایف من (${fa(pending)})` : "وظایف من" },
          { value: "team", title: "وظایف تیم" },
        ]}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <ScrollView refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />} contentContainerStyle={styles.content}>
        {view === "tree" &&
          (members.length ? (
            <>
              <Text style={styles.muted}>
                {fa(members.length)} عضو · {fa(direct)} مستقیم
              </Text>
              <Genealogy members={members} onPress={(id) => router.push({ pathname: "/member", params: { id } })} />
            </>
          ) : loading ? null : (
            <Text style={styles.empty}>
              هنوز زیرمجموعه‌ای نداری.{"\n"}کد معرف تو: {me?.inviteCode}
            </Text>
          ))}

        {view === "mine" && (
          <View style={styles.list}>
            {myTasks.map((task) => (
              <MyTaskCard key={task.id} task={task} onToggle={() => toggle(task)} />
            ))}
            {!myTasks.length && !loading && <Text style={styles.empty}>وظیفه‌ای برایت ثبت نشده</Text>}
          </View>
        )}

        {view === "team" && (
          <View style={styles.list}>
            <Button title="وظیفه‌ی جدید" onPress={() => router.push("/task-form")} disabled={!members.length} />
            {teamTasks.map((task) => (
              <TeamTaskCard
                key={task.id}
                task={task}
                open={openId === task.id}
                onPress={() => setOpenId(openId === task.id ? "" : task.id)}
                onRemove={() => confirmRemove(task.id)}
              />
            ))}
            {!teamTasks.length && !loading && <Text style={styles.empty}>هنوز وظیفه‌ای نساخته‌ای</Text>}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  title: { fontFamily: fonts.bold, fontSize: 22, color: colors.text, alignSelf: "flex-start", paddingHorizontal: 20, paddingVertical: 12 },
  content: { paddingVertical: 12, flexGrow: 1 },
  list: { paddingHorizontal: 16, gap: 10 },
  muted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, textAlign: "center" },
  empty: { fontFamily: fonts.regular, color: colors.muted, textAlign: "center", marginTop: 60, lineHeight: 28 },
  error: { fontFamily: fonts.regular, color: colors.danger, textAlign: "center", marginTop: 8 },
});
