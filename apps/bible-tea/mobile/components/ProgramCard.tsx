import React from "react";
import { View, Text, StyleSheet, Pressable, type StyleProp, type ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import type { Program } from "@/lib/programs-data";
import { dayState, type ProgramProgress } from "@/lib/programs";
import { colors, fonts, fontSize, spacing, radius } from "@/lib/theme";

export function programAccent(program: Program): string {
  return program.gradient[2];
}

export function ProgramBadge({ program, size = 40 }: { program: Program; size?: number }) {
  return (
    <View
      style={[
        styles.badge,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: programAccent(program) },
      ]}
    >
      <Ionicons name={program.icon} size={Math.round(size * 0.5)} color={colors.text} />
    </View>
  );
}

/** One segment per day: done, today, or still ahead. */
export function DayTrack({ program, progress }: { program: Program; progress?: ProgramProgress }) {
  return (
    <View style={styles.track}>
      {program.days.map((_, index) => {
        const state = dayState(program, progress, index);
        return (
          <View
            key={index}
            style={[
              styles.segment,
              state === "done" && styles.segmentDone,
              state === "today" && progress && styles.segmentToday,
            ]}
          />
        );
      })}
    </View>
  );
}

export function ProgramMeta({ program, progress }: { program: Program; progress?: ProgramProgress }) {
  const { t } = useTranslation();
  const done = progress?.done.length ?? 0;
  return (
    <Text style={styles.meta}>
      {done > 0
        ? t("programs.dayOf", { day: Math.min(done, program.days.length), total: program.days.length })
        : t("programs.days", { count: program.days.length })}
    </Text>
  );
}

export function ProgramSurface({
  program,
  style,
  children,
}: {
  program: Program;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.surface, style]}>
      <View style={[styles.strip, { backgroundColor: programAccent(program) }]} />
      {children}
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

  return (
    <Pressable onPress={onPress} style={compact ? styles.compactWrap : undefined} accessibilityRole="button">
      <ProgramSurface program={program} style={[styles.card, compact && styles.compactCard]}>
        <View style={styles.topRow}>
          <ProgramBadge program={program} size={compact ? 36 : 40} />
          {program.season ? (
            <View style={[styles.season, { borderColor: programAccent(program) }]}>
              <Text style={styles.seasonText}>{t("programs.seasonal")}</Text>
            </View>
          ) : null}
        </View>
        <Text style={[styles.title, compact && styles.compactTitle]} numberOfLines={2}>
          {program.title[lang]}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {program.subtitle[lang]}
        </Text>
        {progress ? (
          <View style={styles.footer}>
            <ProgramMeta program={program} progress={progress} />
            <DayTrack program={program} progress={progress} />
          </View>
        ) : null}
      </ProgramSurface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  surface: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    borderRadius: radius.lg,
    overflow: "hidden",
    paddingLeft: 4,
  },
  strip: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  badge: {
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    padding: spacing.md,
    paddingLeft: spacing.md + 4,
  },
  compactWrap: {
    width: 240,
    marginRight: spacing.md,
  },
  compactCard: {
    flex: 1,
    minHeight: 0,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  season: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  seasonText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 10,
    color: colors.textSecondary,
  },
  title: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.lg,
    color: colors.text,
    lineHeight: 22,
  },
  compactTitle: {
    fontSize: fontSize.md,
    lineHeight: 20,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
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
    color: colors.textMuted,
  },
  track: {
    flexDirection: "row",
    gap: 3,
  },
  segment: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceLight,
  },
  segmentDone: {
    backgroundColor: colors.success,
  },
  segmentToday: {
    borderWidth: 1.5,
    borderColor: colors.accent,
    backgroundColor: "transparent",
  },
});
