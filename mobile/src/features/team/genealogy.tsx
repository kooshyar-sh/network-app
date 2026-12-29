import Ionicons from "@expo/vector-icons/Ionicons";
import { Fragment, useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "@/constants/theme";
import type { Member } from "./api";
import { layoutTree } from "./tree-layout";

const COL = 92; // عرض هر ستون
const ROW = 108; // ارتفاع هر سطح
const CIRCLE = 56;
const LINE_TOP = 80; // زیر اسم
const LINE_MID = 94;

const center = (col: number) => col * COL + COL / 2;

export function Genealogy({ members, onPress }: { members: Member[]; onPress: (id: string) => void }) {
  // اولین سطح زیرمجموعه‌ی خود من است
  const rootId = members.find((m) => m.depth === 1)?.sponsorId ?? "me";
  const { nodes, cols, rows } = useMemo(() => layoutTree(rootId, members), [rootId, members]);

  return (
    <ScrollView horizontal contentContainerStyle={styles.scroll}>
      <View style={{ width: cols * COL, height: rows * ROW }}>
        {nodes.map((node) => {
          const top = node.row * ROW;
          const isMe = node.row === 0;
          return (
            <Fragment key={node.id}>
              {node.childCols.length > 0 && (
                <>
                  <View style={[styles.line, { start: center(node.col) - 1, top: top + (isMe ? CIRCLE : LINE_TOP), width: 2, height: LINE_MID - (isMe ? CIRCLE : LINE_TOP) }]} />
                  <View style={[styles.line, { start: center(node.col) - 1, top: top + LINE_MID, height: 2, width: center(node.childCols[node.childCols.length - 1]) - center(node.col) + 2 }]} />
                  {node.childCols.map((col) => (
                    <View key={col} style={[styles.line, { start: center(col) - 1, top: top + LINE_MID, width: 2, height: ROW - LINE_MID }]} />
                  ))}
                </>
              )}
              <Pressable
                style={[styles.node, { start: node.col * COL, top }]}
                onPress={() => onPress(node.id)}
                disabled={isMe}
              >
                <View style={[styles.circle, isMe && styles.me, node.row === 1 && styles.direct]}>
                  <Text style={[styles.letter, isMe && styles.meLetter]}>{isMe ? "من" : node.name.trim().charAt(0)}</Text>
                  {node.isLeader && (
                    <View style={styles.badge}>
                      <Ionicons name="star" size={11} color="#FFFFFF" />
                    </View>
                  )}
                </View>
                <Text style={styles.name} numberOfLines={1}>{isMe ? "" : node.name}</Text>
              </Pressable>
            </Fragment>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: "center", padding: 16 },
  line: { position: "absolute", backgroundColor: colors.border },
  node: { position: "absolute", width: COL, alignItems: "center", gap: 2 },
  circle: { width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  direct: { borderColor: colors.primary },
  me: { backgroundColor: colors.primary, borderColor: colors.primary },
  letter: { fontFamily: fonts.bold, fontSize: 18, color: colors.primary },
  meLetter: { color: "#FFFFFF" },
  badge: { position: "absolute", top: -3, end: -3, width: 20, height: 20, borderRadius: 10, backgroundColor: "#D97706", alignItems: "center", justifyContent: "center" },
  name: { fontFamily: fonts.regular, fontSize: 11, color: colors.text, maxWidth: COL - 6 },
});
