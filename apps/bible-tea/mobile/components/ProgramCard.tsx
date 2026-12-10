import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import type { Program } from "@/lib/programs-data";
import type { ProgramProgress } from "@/lib/programs";
import { colors, fonts, fontSize, spacing, radius } from "@/lib/theme";

const GOLD = "rgba(255,209,102,0.9)";

export function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.min(1, done / total) : 0;
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${Math.round(pct * 100)}%` }]} />
    </View>
  );
}

export function ProgramCard({
  program,
  progress,
  onPress,
  compact,
}: {
  program: Program;
  progress?: ProgramProgress;
  onPress: () => void;
  compact?: boolean;
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "es" ? "es" : "en";
  const done = progress?.done.length ?? 0;

  return (
    <Pressable onPress={onPress} style={compact ? styles.compactWrap : undefined} accessibilityRole="button">
      <LinearGradient
        colors={program.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, compact && styles.compactCard]}
      >
        <View style={styles.topRow}>
          <Ionicons name={program.icon} size={compact ? 20 : 22} color={GOLD} />
          {program.season ? <Text style={styles.badge}>{t("programs.seasonal")}</Text> : null}
        </View>
        <Text style={[styles.title, compact && styles.compactTitle]} numberOfLines={2}>
          {program.title[lang]}
        </Text>
        <Text style={styles.subtitle} numberOfLines={compact ? 2 : 1}>
          {program.subtitle[lang]}
        </Text>
        <View style={styles.footer}>
          {done > 0 ? (
            <>
              <Text style={styles.meta}>{t("programs.dayOf", { day: Math.min(done, program.days.length), total: program.days.length })}</Text>
              <ProgressBar done={done} total={program.days.length} />
            </>
          ) : (
            <Text style={styles.meta}>{t("programs.days", { count: program.days.length })}</Text>
          )}
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: spacing.md,
    minHeight: 150,
    overflow: "hidden",
  },
  compactWrap: {
    width: 220,
    marginRight: spacing.md,
  },
  compactCard: {
    height: 170,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  badge: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: GOLD,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.xl,
    color: colors.text,
    lineHeight: 26,
  },
  compactTitle: {
    fontSize: fontSize.lg,
    lineHeight: 22,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: "rgba(232,214,184,0.85)",
    marginTop: 4,
  },
  footer: {
    marginTop: "auto",
    paddingTop: spacing.sm,
    gap: 6,
  },
  meta: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.xs,
    color: "rgba(255,255,255,0.75)",
  },
  track: {
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.15)",
    overflow: "hidden",
  },
  fill: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
});
