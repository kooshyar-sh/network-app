import { toJalaali } from "jalaali-js";

const months = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
const weekdays = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];

export const fa = (n: number) => n.toLocaleString("fa-IR", { useGrouping: false });
const two = (n: number) => (n < 10 ? fa(0) : "") + fa(n);

export const formatDay = (date: Date) => {
  const { jm, jd } = toJalaali(date);
  return `${weekdays[date.getDay()]} ${fa(jd)} ${months[jm - 1]}`;
};

export const formatTime = (hour: number, minute: number) => `${two(hour)}:${two(minute)}`;

export const formatDateTime = (iso: string) => {
  const date = new Date(iso);
  return `${formatDay(date)}، ساعت ${formatTime(date.getHours(), date.getMinutes())}`;
};

// امروز یا قبل از آن
export const isDueToday = (iso: string) => {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return new Date(iso) <= end;
};
