import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { getFollowUps, getMeetings } from "@/features/pipeline/api";
import { getMyTasks } from "@/features/team/api";
import { formatDateTime } from "@/utils/date";
import { Alarm, loadSettings, ReminderSettings } from "./store";

const CHANNEL_ID = "reminders";
const HOUR = 60 * 60 * 1000;

// وقتی اپ باز است هم اعلان دیده شود
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// کانال و اجازه‌ی اعلان؛ خروجی: اعلان مجاز است یا نه
export async function prepareNotifications() {
  let channelId: string | undefined;
  if (Platform.OS === "android") {
    try {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: "یادآورها",
        importance: Notifications.AndroidImportance.HIGH,
      });
      channelId = CHANNEL_ID;
    } catch (e) {
      // بعضی نسخه‌های Expo Go ساخت کانال را پشتیبانی نمی‌کنند
      console.warn("channel:", e);
    }
  }
  let { granted } = await Notifications.getPermissionsAsync();
  if (!granted) ({ granted } = await Notifications.requestPermissionsAsync());
  return { granted, channelId };
}

// شناسه‌ها پیشوند دارند تا هر گروه جدا پاک و ساخته شود
const ALARM = "alarm:";
const SYNC = "sync:";

async function cancelWhere(match: (id: string) => boolean) {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  for (const { identifier } of all) {
    if (match(identifier)) await Notifications.cancelScheduledNotificationAsync(identifier);
  }
}

function alarmTrigger({ at, repeat }: Alarm, channelId?: string): Notifications.NotificationTriggerInput | null {
  const date = new Date(at);
  const time = { hour: date.getHours(), minute: date.getMinutes(), channelId };
  const { DAILY, WEEKLY, DATE } = Notifications.SchedulableTriggerInputTypes;

  if (repeat === "daily") return { type: DAILY, ...time };
  if (repeat === "weekly") return { type: WEEKLY, weekday: date.getDay() + 1, ...time }; // ۱ = یکشنبه
  return date.getTime() > Date.now() ? { type: DATE, date, channelId } : null;
}

// یادآورهای شخصی؛ به سرور نیاز ندارند
async function rebuildAlarms(settings: ReminderSettings, channelId?: string) {
  await cancelWhere((id) => id.startsWith(ALARM));
  for (const alarm of settings.alarms) {
    const trigger = alarmTrigger(alarm, channelId);
    if (!trigger) continue;
    await Notifications.scheduleNotificationAsync({
      identifier: ALARM + alarm.id,
      content: { title: "یادآوری ⏰", body: alarm.title },
      trigger,
    });
  }
}

// پرزنت، پیگیری و وظایف؛ از روی داده‌ی سرور
async function rebuildSynced(settings: ReminderSettings, channelId?: string) {
  const [meetings, followUps, tasks] = await Promise.all([getMeetings(), getFollowUps(), getMyTasks()]);

  const taskTime = (dueAt: string) => new Date(dueAt).setHours(settings.taskHour, 0, 0, 0);

  const items = [
    ...(settings.meetings ? meetings : [])
      .filter((m) => m.result === "PENDING")
      .map((m) => ({
        id: m.id,
        title: `یک ساعت تا پرزنت ${m.contact.fullName}`,
        body: formatDateTime(m.scheduledAt),
        at: new Date(m.scheduledAt).getTime() - HOUR,
      })),
    ...(settings.followUps ? followUps : []).map((f) => ({
      id: f.id,
      title: `وقت پیگیری ${f.contact.fullName}`,
      body: f.scenario || formatDateTime(f.dueAt),
      at: new Date(f.dueAt).getTime(),
    })),
    ...(settings.tasks ? tasks : [])
      .filter((t) => !t.doneAt && t.dueAt)
      .map((t) => ({
        id: t.id,
        title: "امروز مهلت وظیفه‌ی تیم است",
        body: t.title,
        at: taskTime(t.dueAt!),
      })),
  ]
    .filter((item) => item.at > Date.now())
    .sort((a, b) => a.at - b.at)
    .slice(0, 40); // گوشی تعداد محدودی اعلان زمان‌بندی‌شده نگه می‌دارد

  // فقط بعد از گرفتن موفق داده پاک می‌کنیم، تا بدون اینترنت چیزی از دست نرود
  await cancelWhere((id) => !id.startsWith(ALARM));
  for (const item of items) {
    await Notifications.scheduleNotificationAsync({
      identifier: SYNC + item.id,
      content: { title: item.title, body: item.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(item.at), channelId },
    });
  }
}

async function rebuild() {
  const { granted, channelId } = await prepareNotifications();
  if (!granted) return;

  const settings = await loadSettings();
  await rebuildAlarms(settings, channelId);
  await rebuildSynced(settings, channelId);
}

let queue: Promise<void> = Promise.resolve();

// پشت سر هم اجرا می‌شود تا یادآور تکراری ساخته نشود؛ خطایش جلوی اپ را نمی‌گیرد
export function syncReminders() {
  queue = queue.then(rebuild).catch((e) => console.warn("reminders:", e));
  return queue;
}

export async function cancelReminders() {
  await queue;
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
}
