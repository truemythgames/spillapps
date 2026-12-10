import React, { useMemo } from "react";
import { View, Text, StyleSheet, Pressable, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useProgramStore, visiblePrograms } from "@/lib/programs";
import { ProgramCard } from "@/components/ProgramCard";
import { colors, fonts, fontSize, spacing } from "@/lib/theme";

export default function ProgramsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const progress = useProgramStore((s) => s.progress);
  const programs = useMemo(() => visiblePrograms(), []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Pressable style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backText}>{t("common.back")}</Text>
      </Pressable>
      <FlatList
        data={programs}
        keyExtractor={(p) => p.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 120, gap: spacing.md }}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>{t("programs.allTitle")}</Text>
            <Text style={styles.subtitle}>{t("programs.allSubtitle")}</Text>
          </View>
        }
        renderItem={({ item }) => (
          <ProgramCard
            program={item}
            progress={progress[item.id]}
            onPress={() => router.push(`/program/${item.id}` as any)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
  header: {
    marginBottom: spacing.sm,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.hero,
    color: colors.text,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 22,
    marginTop: spacing.sm,
  },
});
