import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { getFollowUps, getMeetings } from "@/features/pipeline/api";
import { formatDateTime } from "@/utils/date";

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
async function prepare() {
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

function schedule(title: string, body: string, date: Date, channelId?: string) {
  return Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId },
  });
}

// همه‌ی یادآورها را از روی داده‌ی سرور دوباره می‌سازد
async function rebuild() {
  const { granted, channelId } = await prepare();
  if (!granted) return;

  const [meetings, followUps] = await Promise.all([getMeetings(), getFollowUps()]);
  const items = [
    ...meetings
      .filter((m) => m.result === "PENDING")
      .map((m) => ({
        title: `یک ساعت تا پرزنت ${m.contact.fullName}`,
        body: formatDateTime(m.scheduledAt),
        at: new Date(m.scheduledAt).getTime() - HOUR,
      })),
    ...followUps.map((f) => ({
      title: `وقت پیگیری ${f.contact.fullName}`,
      body: f.scenario || formatDateTime(f.dueAt),
      at: new Date(f.dueAt).getTime(),
    })),
  ]
    .filter((item) => item.at > Date.now())
    .sort((a, b) => a.at - b.at)
    .slice(0, 50);

  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const item of items) {
    await schedule(item.title, item.body, new Date(item.at), channelId);
  }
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

export async function sendTestReminder() {
  const { granted, channelId } = await prepare();
  if (!granted) throw new Error("اجازه‌ی اعلان داده نشده است");
  await schedule("هم‌شاخه 🌱", "یادآور کار می‌کند", new Date(Date.now() + 10_000), channelId);
}
