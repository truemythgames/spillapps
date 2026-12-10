import React, { useMemo } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { storage, StorageKeys } from "@/lib/storage";
import { useProgramStore, getProgram, visiblePrograms, isFinished, dayState } from "@/lib/programs";
import { ProgramCard, ProgramBadge, ProgramSurface, ProgramMeta, DayTrack } from "@/components/ProgramCard";
import { colors, fonts, fontSize, spacing } from "@/lib/theme";

/** The program the user is partway through, if any. */
export function useActiveProgram() {
  const active = useProgramStore((s) => s.active);
  const progress = useProgramStore((s) => s.progress);
  const program = getProgram(active);
  const programProgress = active ? progress[active] : undefined;
  return program && !isFinished(program, programProgress) ? { program, progress: programProgress } : undefined;
}

export function ActiveProgramCard() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "es" ? "es" : "en";
  const router = useRouter();
  const current = useActiveProgram();
  if (!current) return null;

  const { program, progress } = current;
  const index = progress?.done.length ?? 0;
  const line =
    dayState(program, progress, index) === "tomorrow"
      ? t("programs.doneToday", { n: index + 1 })
      : t("programs.readyToday", { n: index + 1 });

  return (
    <Pressable onPress={() => router.push(`/program/${program.id}` as any)} accessibilityRole="button">
      <ProgramSurface program={program} style={styles.hero}>
        <View style={styles.heroRow}>
          <ProgramBadge program={program} size={48} />
          <View style={{ flex: 1 }}>
            <Text style={styles.heroLabel}>{t("programs.yourProgram")}</Text>
            <Text style={styles.heroTitle} numberOfLines={2}>{program.title[lang]}</Text>
            <Text style={styles.heroLine}>{line}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </View>
        <View style={{ marginTop: spacing.md, gap: 6 }}>
          <ProgramMeta program={program} progress={progress} />
          <DayTrack program={program} progress={progress} />
        </View>
      </ProgramSurface>
    </Pressable>
  );
}

export function ProgramsRow() {
  const { t } = useTranslation();
  const router = useRouter();
  const progress = useProgramStore((s) => s.progress);
  const current = useActiveProgram();

  const programs = useMemo(() => {
    const suggestedId = storage.getString(StorageKeys.SUGGESTED_PROGRAM);
    const all = visiblePrograms().filter((p) => p.id !== current?.program.id);
    const suggested = all.find((p) => p.id === suggestedId && !progress[p.id]);
    return suggested ? [suggested, ...all.filter((p) => p !== suggested)] : all;
  }, [current?.program.id, progress]);

  if (programs.length === 0) return null;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View>
          <Text style={styles.label}>{t("programs.sectionLabel")}</Text>
          <Text style={styles.title}>{t("programs.sectionTitle")}</Text>
        </View>
        <Pressable onPress={() => router.push("/programs" as any)} hitSlop={10}>
          <Text style={styles.seeAll}>{t("programs.seeAll")}</Text>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
        {programs.map((p) => (
          <ProgramCard
            key={p.id}
            compact
            program={p}
            progress={progress[p.id]}
            onPress={() => router.push(`/program/${p.id}` as any)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.xl,
  },
  hero: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.xl,
    padding: spacing.md,
    paddingLeft: spacing.md + 4,
  },
  heroLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginBottom: 2,
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  heroTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.lg,
    color: colors.text,
    lineHeight: 22,
  },
  heroLine: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  label: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.xs,
    color: colors.accent,
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.xl,
    color: colors.text,
  },
  seeAll: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.sm,
    color: colors.accent,
  },
  list: {
    paddingHorizontal: spacing.md,
  },
});
