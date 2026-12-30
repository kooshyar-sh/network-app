import { File, Paths } from "expo-file-system";
import * as SecureStore from "expo-secure-store";
import { TOKEN_KEY } from "@/api/client";

export type Repeat = "once" | "daily" | "weekly";
export type Alarm = { id: string; title: string; at: string; repeat: Repeat };

export type ReminderSettings = {
  meetings: boolean;
  followUps: boolean;
  tasks: boolean;
  taskHour: number; // ساعت یادآوری وظایف در روز مهلت
  alarms: Alarm[];
};

const defaults: ReminderSettings = { meetings: true, followUps: true, tasks: true, taskHour: 10, alarms: [] };

// هر حساب فایل خودش را دارد تا یادآورهای کاربران قاطی نشود
async function settingsFile() {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (!token) return null;
  const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const userId: string = JSON.parse(atob(payload)).sub;
  return new File(Paths.document, `reminders-${userId}.json`);
}

export async function loadSettings(): Promise<ReminderSettings> {
  const file = await settingsFile();
  if (!file?.exists) return defaults;
  try {
    return { ...defaults, ...JSON.parse(await file.text()) };
  } catch {
    return defaults;
  }
}

export async function saveSettings(settings: ReminderSettings) {
  const file = await settingsFile();
  if (!file) return;
  if (!file.exists) file.create();
  await file.write(JSON.stringify(settings));
}
