import Ionicons from "@expo/vector-icons/Ionicons";
import { ComponentProps } from "react";
import { StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, fonts } from "@/constants/theme";

type Props = {
  icon: ComponentProps<typeof Ionicons>["name"];
  title: string;
  text: string;
};

export function ComingSoon({ icon, title, text }: Props) {
  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <Ionicons name={icon} size={56} color={colors.primary} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.text}>{text}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 32,
    backgroundColor: colors.background,
  },
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.text },
  text: { fontFamily: fonts.regular, color: colors.muted, textAlign: "center" },
});
