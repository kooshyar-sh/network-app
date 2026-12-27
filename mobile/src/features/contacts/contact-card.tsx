import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "@/constants/theme";
import { Contact, statusLabels } from "./api";

export function ContactCard({ contact, onPress }: { contact: Contact; onPress: () => void }) {
  const details = [contact.relation, contact.job, contact.age && `${contact.age} ساله`]
    .filter(Boolean)
    .join(" • ");

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{contact.closeness.toLocaleString("fa-IR")}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{contact.fullName}</Text>
        {details ? <Text style={styles.details}>{details}</Text> : null}
      </View>
      <Text style={styles.status}>{statusLabels[contact.status]}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.06)",
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontFamily: fonts.bold, color: "#FFFFFF", fontSize: 16 },
  info: { flex: 1, alignItems: "flex-start" },
  name: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  details: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  status: { fontFamily: fonts.regular, fontSize: 12, color: colors.primary },
});
