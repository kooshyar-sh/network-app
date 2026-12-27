import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts } from "@/constants/theme";

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export function Button({ title, onPress, loading, disabled }: Props) {
  const inactive = disabled || loading;

  return (
    <Pressable
      style={({ pressed }) => [styles.button, (inactive || pressed) && styles.dim]}
      onPress={onPress}
      disabled={inactive}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <Text style={styles.text}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    height: 54,
    marginTop: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  dim: { opacity: 0.6 },
  text: { fontFamily: fonts.bold, fontSize: 16, color: "#FFFFFF" },
});
