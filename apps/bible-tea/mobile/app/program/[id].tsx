import React, { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Alert, Linking } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import * as Haptics from "expo-haptics";
import { useAppStore } from "@/stores/app";
import { useGate } from "@/lib/useGate";
import {
  useProgramStore,
  getProgram,
  isFinished,
  dayState,
  programVerse,
  type DayState,
} from "@/lib/programs";
import {
  getReminderPrefs,
  setReminderPrefs,
  ensureReminderPermission,
  rescheduleReminders,
  offerRemindersOnce,
  slotTimeLabel,
  type ReminderPrefs,
  type ReminderSlot,
} from "@/lib/reminders";
import { ProgressBar } from "@/components/ProgramCard";
import { trackScreen } from "@/lib/analytics";
import { colors, fonts, fontSize, spacing, radius } from "@/lib/theme";

const GOLD = "rgba(255,209,102,0.9)";
const SLOTS: ReminderSlot[] = ["morning", "midday", "evening"];

export default function ProgramScreen() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "es" ? "es" : "en";
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { guardedPush } = useGate();
  const stories = useAppStore((s) => s.stories);
  const active = useProgramStore((s) => s.active);
  const progress = useProgramStore((s) => s.progress);
  const start = useProgramStore((s) => s.start);
  const leave = useProgramStore((s) => s.leave);

  const program = getProgram(id);
  const p = program ? progress[program.id] : undefined;
  const started = !!p && active === program?.id;
  const finished = !!program && isFinished(program, p);
  const nextIndex = p?.done.length ?? 0;
  const [expanded, setExpanded] = useState<number | null>(finished ? null : nextIndex);
  const [prefs, setPrefs] = useState<ReminderPrefs>(getReminderPrefs);

  useEffect(() => {
    trackScreen(`program_${id}`);
  }, [id]);

  useEffect(() => {
    if (!finished) setExpanded(nextIndex);
  }, [nextIndex, finished]);

  const storyFor = useCallback(
    (slug: string) => stories.find((s) => s.id === slug || s.apiId === `st-${slug}`),
    [stories],
  );

  const doStart = useCallback(
    async (then?: () => void) => {
      if (!program) return;
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      start(program.id);
      await offerRemindersOnce();
      setPrefs(getReminderPrefs());
      then?.();
    },
    [program, start],
  );

  const handleStart = useCallback(
    (then?: () => void) => {
      if (!program) return;
      const current = getProgram(active);
      if (current && current.id !== program.id && !isFinished(current, progress[current.id])) {
        Alert.alert(t("programs.switchTitle"), t("programs.switchBody", { current: current.title[lang] }), [
          { text: t("common.cancel"), style: "cancel" },
          { text: t("programs.switchConfirm"), onPress: () => void doStart(then) },
        ]);
        return;
      }
      void doStart(then);
    },
    [program, active, progress, t, lang, doStart],
  );

  const openDay = useCallback(
    (index: number, state: DayState) => {
      if (!program) return;
      if (state === "tomorrow") {
        Alert.alert(t("programs.tomorrowTitle"), t("programs.tomorrowBody", { n: index + 1 }));
        return;
      }
      if (state === "locked") {
        Alert.alert(t("programs.lockedTitle"), t("programs.lockedBody", { n: nextIndex + 1 }));
        return;
      }
      guardedPush(`/story/${program.days[index].story}`);
    },
    [program, nextIndex, guardedPush, t],
  );

  const pickReminder = useCallback(
    async (slot: ReminderSlot | null) => {
      if (slot === null) {
        const next = { ...prefs, enabled: false, asked: true };
        setReminderPrefs(next);
        setPrefs(next);
        await rescheduleReminders();
        return;
      }
      const granted = await ensureReminderPermission();
      if (!granted) {
        Alert.alert(t("programs.reminderDeniedTitle"), t("programs.reminderDeniedBody"), [
          { text: t("common.cancel"), style: "cancel" },
          { text: t("programs.openSettings"), onPress: () => void Linking.openSettings() },
        ]);
        return;
      }
      const next = { enabled: true, slot, asked: true };
      setReminderPrefs(next);
      setPrefs(next);
      await rescheduleReminders();
    },
    [prefs, t],
  );

  const confirmLeave = useCallback(() => {
    Alert.alert(t("programs.leaveTitle"), t("programs.leaveBody"), [
      { text: t("common.cancel"), style: "cancel" },
      { text: t("programs.leave"), style: "destructive", onPress: leave },
    ]);
  }, [leave, t]);

  if (!program) {
    return (
      <View style={[styles.container, styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.description}>{t("story.notFound")}</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: spacing.md }}>
          <Text style={styles.backText}>{t("story.goBack")}</Text>
        </Pressable>
      </View>
    );
  }

  const nextState = dayState(program, started ? p : undefined, nextIndex);

  let cta: { label: string; onPress: () => void; muted?: boolean };
  if (!started || finished) {
    cta = { label: finished ? t("programs.restart") : p?.done.length ? t("programs.continueDay", { n: nextIndex + 1 }) : t("programs.start"), onPress: () => handleStart() };
  } else if (nextState === "tomorrow") {
    cta = { label: t("programs.doneToday", { n: nextIndex + 1 }), onPress: () => openDay(nextIndex, "tomorrow"), muted: true };
  } else {
    cta = { label: nextIndex === 0 ? t("programs.startDay", { n: 1 }) : t("programs.continueDay", { n: nextIndex + 1 }), onPress: () => openDay(nextIndex, "today") };
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Pressable style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backText}>{t("common.back")}</Text>
      </Pressable>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        <LinearGradient colors={program.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <Ionicons name={program.icon} size={32} color={GOLD} />
          <Text style={styles.heroTitle}>{program.title[lang]}</Text>
          <Text style={styles.heroSubtitle}>{program.subtitle[lang]}</Text>
          <Text style={styles.description}>{program.description[lang]}</Text>
          <View style={{ marginTop: spacing.md, gap: 6 }}>
            <Text style={styles.meta}>
              {p?.done.length
                ? t("programs.dayOf", { day: Math.min(p.done.length, program.days.length), total: program.days.length })
                : t("programs.days", { count: program.days.length })}
            </Text>
            {p?.done.length ? <ProgressBar done={p.done.length} total={program.days.length} /> : null}
          </View>
        </LinearGradient>

        <Pressable
          style={[styles.cta, cta.muted && styles.ctaMuted]}
          onPress={cta.onPress}
          accessibilityRole="button"
        >
          <Text style={[styles.ctaText, cta.muted && styles.ctaTextMuted]}>{cta.label}</Text>
        </Pressable>

        {started && !finished ? (
          <View style={styles.reminder}>
            <Text style={styles.reminderTitle}>{t("programs.reminderTitle")}</Text>
            <Text style={styles.reminderSubtitle}>{t("programs.reminderSubtitle")}</Text>
            <View style={styles.chips}>
              <Chip label={t("programs.reminderOff")} on={!prefs.enabled} onPress={() => void pickReminder(null)} />
              {SLOTS.map((slot) => (
                <Chip
                  key={slot}
                  label={`${t(`programs.reminder${slot[0].toUpperCase()}${slot.slice(1)}`)} · ${slotTimeLabel(slot, i18n.language)}`}
                  on={prefs.enabled && prefs.slot === slot}
                  onPress={() => void pickReminder(slot)}
                />
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.days}>
          {program.days.map((day, index) => {
            const state = dayState(program, p, index);
            const story = storyFor(day.story);
            const open = expanded === index && (state === "today" || state === "done");
            const verse = programVerse(day.verse, lang);
            return (
              <View key={`${day.story}-${index}`} style={[styles.day, open && styles.dayOpen]}>
                <Pressable
                  style={styles.dayRow}
                  onPress={() => {
                    if (state === "today" || state === "done") setExpanded(open ? null : index);
                    else openDay(index, state);
                  }}
                >
                  <View style={[styles.dot, state === "done" && styles.dotDone, state === "today" && styles.dotToday]}>
                    {state === "done" ? (
                      <Ionicons name="checkmark" size={14} color={colors.background} />
                    ) : state === "locked" || state === "tomorrow" ? (
                      <Ionicons name="lock-closed" size={11} color={colors.textMuted} />
                    ) : (
                      <Text style={styles.dotText}>{index + 1}</Text>
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.dayLabel}>{t("programs.dayN", { n: index + 1 })}</Text>
                    <Text style={[styles.dayTitle, state === "locked" && styles.dayTitleLocked]} numberOfLines={1}>
                      {story?.title ?? day.story.replace(/-/g, " ")}
                    </Text>
                  </View>
                  <Text style={[styles.dayState, state === "today" && { color: colors.accent }]}>
                    {state === "done" ? t("programs.done") : state === "today" ? t("programs.today") : state === "tomorrow" ? t("programs.tomorrow") : ""}
                  </Text>
                </Pressable>

                {open ? (
                  <View style={styles.dayBody}>
                    {verse ? (
                      <View style={styles.verse}>
                        <Text style={styles.sectionLabel}>{t("programs.verse")}</Text>
                        <Text style={styles.verseText}>“{verse.text}”</Text>
                        <Text style={styles.verseRef}>{verse.ref}</Text>
                      </View>
                    ) : null}
                    <Text style={styles.sectionLabel}>{t("programs.reflect")}</Text>
                    <Text style={styles.question}>{day.question[lang]}</Text>
                    <Pressable
                      style={styles.listen}
                      onPress={() => {
                        if (!started && !finished && state === "today") {
                          handleStart(() => openDay(index, "today"));
                          return;
                        }
                        openDay(index, state);
                      }}
                    >
                      <Ionicons name="play" size={16} color={colors.background} />
                      <Text style={styles.listenText}>{t("programs.listen")}</Text>
                    </Pressable>
                    <Pressable
                      style={styles.discuss}
                      onPress={() =>
                        guardedPush(
                          `/chat?topic=story&storyId=${encodeURIComponent(day.story)}` +
                            `&storyTitle=${encodeURIComponent(story?.title ?? "")}` +
                            `&storyRef=${encodeURIComponent(story?.bibleRef ?? "")}` +
                            `&question=${encodeURIComponent(day.question[lang])}`,
                        )
                      }
                    >
                      <Ionicons name="chatbubble-ellipses-outline" size={16} color={colors.primary} />
                      <Text style={styles.discussText}>{t("programs.discuss")}</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>

        {started && !finished ? (
          <Pressable onPress={confirmLeave} style={styles.leave}>
            <Text style={styles.leaveText}>{t("programs.leave")}</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, on && styles.chipOn]} accessibilityState={{ selected: on }}>
      <Text style={[styles.chipText, on && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  backBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  backText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.md,
    color: colors.primary,
  },
  hero: {
    marginHorizontal: spacing.lg,
    borderRadius: radius.xl,
    padding: spacing.lg,
    overflow: "hidden",
  },
  heroTitle: {
    fontFamily: fonts.heading,
    fontSize: fontSize.xxl,
    lineHeight: 34,
    color: colors.text,
    marginTop: spacing.md,
  },
  heroSubtitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.sm,
    color: GOLD,
    marginTop: 4,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    lineHeight: 22,
    color: "rgba(232,214,184,0.9)",
    marginTop: spacing.sm,
  },
  meta: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.xs,
    color: "rgba(255,255,255,0.75)",
  },
  cta: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    paddingVertical: 15,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
  },
  ctaMuted: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  ctaText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.md,
    color: colors.background,
    textAlign: "center",
  },
  ctaTextMuted: {
    color: colors.textSecondary,
  },
  reminder: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  reminderTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.md,
    color: colors.text,
  },
  reminderSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surfaceLight,
  },
  chipOn: {
    borderColor: colors.accent,
    backgroundColor: "rgba(255,209,102,0.12)",
  },
  chipText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  chipTextOn: {
    color: colors.text,
  },
  days: {
    marginTop: spacing.lg,
    marginHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  day: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    overflow: "hidden",
  },
  dayOpen: {
    borderColor: "rgba(255,209,102,0.35)",
  },
  dayRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceLight,
  },
  dotDone: {
    backgroundColor: colors.success,
  },
  dotToday: {
    backgroundColor: colors.accent,
  },
  dotText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.xs,
    color: colors.background,
  },
  dayLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  dayTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.md,
    color: colors.text,
    marginTop: 1,
  },
  dayTitleLocked: {
    color: colors.textSecondary,
  },
  dayState: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
  dayBody: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  verse: {
    backgroundColor: colors.surfaceLight,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  sectionLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.xs,
    letterSpacing: 1.2,
    color: colors.accent,
    marginBottom: 6,
    textTransform: "uppercase",
  },
  verseText: {
    fontFamily: fonts.heading,
    fontSize: fontSize.lg,
    lineHeight: 24,
    color: colors.text,
  },
  verseRef: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.sm,
    color: "rgba(232,214,184,0.9)",
    marginTop: 6,
  },
  question: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  listen: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    paddingVertical: 12,
    marginTop: spacing.md,
  },
  listenText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.md,
    color: colors.background,
  },
  discuss: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: radius.full,
    paddingVertical: 12,
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  discussText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.md,
    color: colors.primary,
  },
  leave: {
    alignSelf: "center",
    paddingVertical: spacing.lg,
  },
  leaveText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
});
