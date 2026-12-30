import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";
import { fonts } from "@/constants/theme";

const GOLD = "#FBBF24";

// دکمه‌ی ویژه: یک گرادینت بزرگ پشت دکمه می‌چرخد و فقط لبه‌ی آن دیده می‌شود
export function LeaderButton({ active, onPress }: { active: boolean; onPress: () => void }) {
  const [spin] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 3500, easing: Easing.linear, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [spin]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.frame, pressed && styles.pressed]}>
      <Animated.View style={[styles.spinner, { transform: [{ rotate }] }]}>
        <LinearGradient
          colors={["#FBBF24", "#7C3AED", "#0F172A", "#0F766E", "#FBBF24"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fill}
        />
      </Animated.View>

      <View style={styles.inner}>
        <View style={styles.medal}>
          <Ionicons name={active ? "star" : "ribbon"} size={24} color="#0F172A" />
        </View>
        <View style={styles.texts}>
          <Text style={styles.title}>{active ? "پنل لیدری" : "درخواست پنل لیدری"}</Text>
          <Text style={styles.subtitle}>
            {active ? "مدیریت آموزش‌ها و پاسخ‌های تیم" : "ویژه‌ی لیدرها، پس از تأیید مدارک"}
          </Text>
        </View>
        <Ionicons name={active ? "chevron-back" : "lock-closed"} size={20} color={GOLD} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: { borderRadius: 20, overflow: "hidden", padding: 3, alignItems: "center", justifyContent: "center", boxShadow: "0 6px 18px rgba(124, 58, 237, 0.3)" },
  pressed: { transform: [{ scale: 0.98 }] },
  spinner: { position: "absolute", width: 600, height: 600 },
  fill: { flex: 1 },
  inner: { alignSelf: "stretch", flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#0F172A", borderRadius: 17, paddingHorizontal: 16, paddingVertical: 18 },
  medal: { width: 44, height: 44, borderRadius: 22, backgroundColor: GOLD, alignItems: "center", justifyContent: "center" },
  texts: { flex: 1, gap: 2, alignItems: "flex-start" },
  title: { fontFamily: fonts.bold, fontSize: 17, color: GOLD },
  subtitle: { fontFamily: fonts.regular, fontSize: 12, color: "#CBD5E1" },
});
