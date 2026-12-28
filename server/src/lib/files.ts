import { randomUUID } from "node:crypto";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { HttpError } from "./http-error.ts";

// پوشه‌ی خصوصی: هرگز با express.static عمومی‌اش نکن
export const UPLOAD_DIR = path.resolve("uploads");

// نوع فایل از روی بایت‌های اولش تشخیص داده می‌شود، نه اسمش
function detectExtension(data: Buffer) {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  return null;
}

export async function saveImage(data: Buffer) {
  const extension = detectExtension(data);
  if (!extension) throw new HttpError(400, "فقط تصویر JPG یا PNG قبول است");

  const name = `${randomUUID()}.${extension}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), data);
  return name;
}

export async function deleteImage(name: string) {
  await unlink(path.join(UPLOAD_DIR, name)).catch((err) => console.error(err));
}