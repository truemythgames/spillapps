import React, { useMemo } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { storage, StorageKeys } from "@/lib/storage";
import { useProgramStore, getProgram, visiblePrograms, isFinished, dayState } from "@/lib/programs";
import { ProgramCard, ProgressBar } from "@/components/ProgramCard";
import { colors, fonts, fontSize, spacing, radius } from "@/lib/theme";

const GOLD = "rgba(255,209,102,0.9)";

export function HomePrograms() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "es" ? "es" : "en";
  const router = useRouter();
  const active = useProgramStore((s) => s.active);
  const progress = useProgramStore((s) => s.progress);

  const programs = useMemo(() => visiblePrograms(), []);
  const activeProgram = getProgram(active);
  const activeProgress = active ? progress[active] : undefined;
  const inProgress = activeProgram && !isFinished(activeProgram, activeProgress) ? activeProgram : undefined;
  const suggested = inProgress ? undefined : getProgram(storage.getString(StorageKeys.SUGGESTED_PROGRAM));
  const hero = inProgress ?? (suggested && !progress[suggested.id] ? suggested : undefined);

  if (programs.length === 0) return null;

  let heroLine = "";
  if (hero) {
    const p = progress[hero.id];
    const index = p?.done.length ?? 0;
    const state = dayState(hero, p, index);
    heroLine =
      !p ? t("programs.days", { count: hero.days.length })
      : state === "tomorrow" ? t("programs.doneToday", { n: index + 1 })
      : t("programs.readyToday", { n: index + 1 });
  }

  return (
    <View style={styles.section}>
      {hero ? (
        <Pressable onPress={() => router.push(`/program/${hero.id}` as any)} accessibilityRole="button">
          <LinearGradient colors={hero.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
            <Text style={styles.heroLabel}>{inProgress ? t("programs.yourProgram") : t("programs.suggested")}</Text>
            <View style={styles.heroRow}>
              <Ionicons name={hero.icon} size={26} color={GOLD} />
              <View style={{ flex: 1 }}>
                <Text style={styles.heroTitle} numberOfLines={2}>{hero.title[lang]}</Text>
                <Text style={styles.heroLine}>{heroLine}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.7)" />
            </View>
            {inProgress ? (
              <View style={{ marginTop: spacing.md }}>
                <ProgressBar done={activeProgress?.done.length ?? 0} total={hero.days.length} />
              </View>
            ) : null}
          </LinearGradient>
        </Pressable>
      ) : null}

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
        {programs
          .filter((p) => p.id !== hero?.id)
          .map((p) => (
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
    marginHorizontal: spacing.lg,
    marginBottom: spacing.xl,
    borderRadius: radius.xl,
    padding: spacing.lg,
    overflow: "hidden",
  },
  heroLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.xs,
    letterSpacing: 1.5,
    color: GOLD,
    marginBottom: spacing.sm,
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  heroTitle: {
    fontFamily: fonts.heading,
    fontSize: fontSize.xl,
    color: colors.text,
    lineHeight: 26,
  },
  heroLine: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: "rgba(232,214,184,0.9)",
    marginTop: 2,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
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
    color: colors.primary,
  },
  list: {
    paddingHorizontal: spacing.lg,
  },
});
