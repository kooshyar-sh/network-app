import * as SecureStore from "expo-secure-store";
import { api, TOKEN_KEY } from "./client";

// ورود و ثبت‌نام هر دو توکن برمی‌گردانند
export async function authenticate(path: "/auth/login" | "/auth/register", body: object) {
  const { token } = await api<{ token: string }>(path, {
    method: "POST",
    body: JSON.stringify(body),
  });
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}
