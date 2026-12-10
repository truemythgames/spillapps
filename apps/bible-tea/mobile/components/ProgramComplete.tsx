import React, { useCallback, useRef, useState } from "react";
import { View, Text, StyleSheet, Pressable, Modal, Share, Platform, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import * as Haptics from "expo-haptics";
import { useProgramStore, getProgram } from "@/lib/programs";
import { trackEvent } from "@/lib/analytics";
import { colors, fonts, fontSize, spacing, radius } from "@/lib/theme";

const SITE_URL = "https://bibletea.app/";
const GOLD = "rgba(255,209,102,0.9)";

/** Shown once when the last day of a program is finished. */
export function ProgramComplete() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "es" ? "es" : "en";
  const router = useRouter();
  const celebrate = useProgramStore((s) => s.celebrate);
  const dismiss = useProgramStore((s) => s.dismissCelebration);
  const cardRef = useRef<React.ComponentRef<typeof View>>(null);
  const [sharing, setSharing] = useState(false);
  const program = getProgram(celebrate);

  const onShow = useCallback(() => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const share = useCallback(async () => {
    if (!program || sharing) return;
    setSharing(true);
    trackEvent("program_shared", { program_id: program.id });
    const message = t("programs.shareMessage", { title: program.title[lang], url: SITE_URL });
    try {
      const uri = await captureRef(cardRef, { format: "png", quality: 1, result: "tmpfile" });
      const fileUri = uri.startsWith("file://") ? uri : `file://${uri}`;
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, { mimeType: "image/png", UTI: "public.png", dialogTitle: t("programs.share") });
      } else {
        await Share.share(Platform.OS === "ios" ? { message, url: SITE_URL } : { message });
      }
    } catch {
      try {
        await Share.share(Platform.OS === "ios" ? { message, url: SITE_URL } : { message });
      } catch {}
    } finally {
      setSharing(false);
    }
  }, [program, sharing, t, lang]);

  const next = useCallback(() => {
    dismiss();
    router.push("/programs" as any);
  }, [dismiss, router]);

  if (!program) return null;

  return (
    <Modal visible transparent animationType="fade" onShow={onShow} onRequestClose={dismiss}>
      <View style={styles.backdrop}>
        <Pressable style={styles.close} onPress={dismiss} hitSlop={12} accessibilityLabel={t("common.done")}>
          <Ionicons name="close" size={24} color={colors.text} />
        </Pressable>

        <View ref={cardRef} collapsable={false} style={styles.cardWrap}>
          <LinearGradient colors={program.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
            <View style={styles.brandRow}>
              <Text style={styles.brandEmoji}>🍵</Text>
              <Text style={styles.brand}>{t("share.brand")}</Text>
            </View>
            <Ionicons name={program.icon} size={44} color={GOLD} style={{ marginTop: spacing.xl }} />
            <Text style={styles.label}>{t("programs.completeLabel")}</Text>
            <Text style={styles.title}>{program.title[lang]}</Text>
            <Text style={styles.body}>
              {t("programs.completeBody", { days: program.days.length, title: program.title[lang] })}
            </Text>
            <Text style={styles.url}>bibletea.app</Text>
          </LinearGradient>
        </View>

        <Text style={styles.headline}>{t("programs.completeTitle")}</Text>

        <Pressable style={styles.primary} onPress={share} disabled={sharing}>
          {sharing ? (
            <ActivityIndicator color={colors.background} />
          ) : (
            <>
              <Ionicons name="share-outline" size={18} color={colors.background} />
              <Text style={styles.primaryText}>{t("programs.share")}</Text>
            </>
          )}
        </Pressable>
        <Pressable style={styles.secondary} onPress={next}>
          <Text style={styles.secondaryText}>{t("programs.nextProgram")}</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(5,5,8,0.92)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  close: {
    position: "absolute",
    top: 60,
    right: spacing.lg,
  },
  cardWrap: {
    width: 300,
    borderRadius: radius.xl,
    overflow: "hidden",
  },
  card: {
    height: 380,
    padding: spacing.lg,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  brandEmoji: {
    fontSize: 16,
  },
  brand: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: "rgba(255,255,255,0.75)",
    letterSpacing: 1.5,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: GOLD,
    marginTop: spacing.lg,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 26,
    lineHeight: 32,
    color: colors.text,
    marginTop: spacing.xs,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: "rgba(232,214,184,0.9)",
    marginTop: spacing.sm,
  },
  url: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: "rgba(255,255,255,0.45)",
    marginTop: "auto",
  },
  headline: {
    fontFamily: fonts.heading,
    fontSize: fontSize.xxl,
    color: colors.text,
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  primary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    paddingVertical: 14,
    width: 300,
  },
  primaryText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.md,
    color: colors.background,
  },
  secondary: {
    paddingVertical: 14,
    marginTop: spacing.sm,
  },
  secondaryText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.md,
    color: colors.primary,
  },
});
