import Ionicons from "@expo/vector-icons/Ionicons";
import { ComponentProps } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts } from "@/constants/theme";

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  // primary: کار اصلی صفحه | secondary: کار فرعی | danger: خروج و حذف
  variant?: "primary" | "secondary" | "danger";
  icon?: ComponentProps<typeof Ionicons>["name"];
};

const looks = {
  primary: { background: colors.primary, border: colors.primary, text: "#FFFFFF" },
  secondary: { background: "#FFFFFF", border: colors.primary, text: colors.primary },
  danger: { background: "#FEF2F2", border: "#FECACA", text: colors.danger },
};

export function Button({ title, onPress, loading, disabled, variant = "primary", icon }: Props) {
  const inactive = disabled || loading;
  const look = looks[variant];

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: look.background, borderColor: look.border },
        pressed && styles.pressed,
        inactive && styles.dim,
      ]}
      onPress={onPress}
      disabled={inactive}
    >
      {loading ? (
        <ActivityIndicator color={look.text} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={20} color={look.text} />}
          <Text style={[styles.text, { color: look.text }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    gap: 8,
    borderWidth: 1.5,
    borderRadius: 14,
    height: 54,
    marginTop: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  dim: { opacity: 0.5 },
  text: { fontFamily: fonts.bold, fontSize: 16 },
});
