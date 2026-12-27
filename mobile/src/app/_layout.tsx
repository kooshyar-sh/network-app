import {
  useFonts,
  Vazirmatn_400Regular,
  Vazirmatn_700Bold,
} from "@expo-google-fonts/vazirmatn";
import { Stack } from "expo-router";

export default function RootLayout() {
  const [loaded, error] = useFonts({ Vazirmatn_400Regular, Vazirmatn_700Bold });
  if (!loaded && !error) return null;

  return <Stack screenOptions={{ headerShown: false }} />;
}