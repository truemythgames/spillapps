import React, { useMemo } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { getVerseOfTheDay } from "@/lib/daily-verses";
import { colors, fonts, fontSize, spacing, radius } from "@/lib/theme";

export function VerseOfTheDay({ onPress }: { onPress: () => void }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "es" ? "es" : "en";
  const verse = useMemo(() => getVerseOfTheDay(new Date(), lang), [lang]);

  return (
    <Pressable
      onPress={onPress}
      style={styles.strip}
      accessibilityRole="button"
      accessibilityLabel={`${t("share.verseOfTheDay")}: ${verse.text} ${verse.ref}`}
    >
      <Ionicons name="book-outline" size={16} color={colors.accent} style={styles.icon} />
      <View style={styles.body}>
        <Text style={styles.verse}>“{verse.text}”</Text>
        <Text style={styles.ref}>{verse.ref}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    marginHorizontal: spacing.md,
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  icon: {
    marginTop: 2,
  },
  body: {
    flex: 1,
  },
  verse: {
    fontFamily: fonts.headingMedium,
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: colors.text,
  },
  ref: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: 4,
  },
});
