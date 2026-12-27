import Ionicons from "@expo/vector-icons/Ionicons";
import { Redirect, Tabs } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { ComponentProps, useEffect, useState } from "react";
import { TOKEN_KEY } from "@/api/client";
import { colors, fonts } from "@/constants/theme";

type IconName = ComponentProps<typeof Ionicons>["name"];

// ترتیب تب‌ها همین ترتیب است (اولی سمت راست)
const tabs: { name: string; title: string; icon: IconName }[] = [
  { name: "index", title: "خانه", icon: "home-outline" },
  { name: "contacts", title: "لیست من", icon: "list-outline" },
  { name: "followups", title: "پیگیری‌ها", icon: "calendar-outline" },
  { name: "team", title: "تیم", icon: "git-network-outline" },
  { name: "learn", title: "آموزش", icon: "book-outline" },
];

export default function TabsLayout() {
  const [token, setToken] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    SecureStore.getItemAsync(TOKEN_KEY).then(setToken);
  }, []);

  if (token === undefined) return null; // هنوز در حال خواندن توکن
  if (token === null) return <Redirect href="/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.regular, fontSize: 11 },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name={tab.icon} size={size} color={color as string} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
