import Ionicons from "@expo/vector-icons/Ionicons";
import { ComponentProps, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors, fonts } from "@/constants/theme";

type Props = ComponentProps<typeof TextInput> & {
  label: string;
  icon: ComponentProps<typeof Ionicons>["name"];
  isPassword?: boolean;
};

export function TextField({ label, icon, isPassword, ...inputProps }: Props) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.field, inputProps.multiline && styles.tall, focused && styles.focused]}>
        <Ionicons name={icon} size={20} color={colors.muted} />
        <TextInput
          style={[styles.input, inputProps.multiline && styles.tallInput]}
          placeholderTextColor={colors.border}
          secureTextEntry={isPassword && !visible}
          autoCapitalize={isPassword ? "none" : undefined}
          autoCorrect={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...inputProps}
        />
        {isPassword && (
          <Pressable
            onPress={() => setVisible((v) => !v)}
            hitSlop={12}
            accessibilityLabel={visible ? "پنهان کردن رمز" : "نمایش رمز"}
          >
            <Ionicons
              name={visible ? "eye-off-outline" : "eye-outline"}
              size={22}
              color={colors.muted}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 8, marginTop: 6 },
  label: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 54,
  },
  focused: { borderColor: colors.primary },
  // حالت چندخطی برای متن‌های بلند
  tall: { height: 180, alignItems: "flex-start", paddingVertical: 10 },
  tallInput: { height: "100%", textAlign: "auto", textAlignVertical: "top" },
  input: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
    textAlign: "center",
  },
});
