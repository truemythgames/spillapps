import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import i18n from "@/lib/i18n";
import { storage, StorageKeys } from "@/lib/storage";
import { getVerseOfTheDay } from "@/lib/daily-verses";
import { useAppStore } from "@/stores/app";
import { activeProgramToday, type Lang } from "@/lib/programs";

export type ReminderSlot = "morning" | "midday" | "evening";

export const REMINDER_SLOTS: Record<ReminderSlot, { hour: number; minute: number }> = {
  morning: { hour: 8, minute: 0 },
  midday: { hour: 12, minute: 30 },
  evening: { hour: 21, minute: 0 },
};

export interface ReminderPrefs {
  enabled: boolean;
  slot: ReminderSlot;
  /** The permission prompt is offered once automatically; after that only from the picker. */
  asked: boolean;
}

const CHANNEL_ID = "daily";
/** iOS keeps at most 64 pending; a week is plenty since every launch reschedules. */
const DAYS_AHEAD = 7;

export function getReminderPrefs(): ReminderPrefs {
  const raw = storage.getString(StorageKeys.REMINDERS);
  const fallback: ReminderPrefs = { enabled: false, slot: "morning", asked: false };
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return {
      enabled: !!parsed.enabled,
      slot: parsed.slot in REMINDER_SLOTS ? parsed.slot : "morning",
      asked: !!parsed.asked,
    };
  } catch {
    return fallback;
  }
}

export function setReminderPrefs(prefs: ReminderPrefs) {
  storage.set(StorageKeys.REMINDERS, JSON.stringify(prefs));
}

export function slotTimeLabel(slot: ReminderSlot, lang: string): string {
  const { hour, minute } = REMINDER_SLOTS[slot];
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  try {
    return d.toLocaleTimeString(lang, { hour: "numeric", minute: "2-digit" });
  } catch {
    return `${hour}:${String(minute).padStart(2, "0")}`;
  }
}

let handlerSet = false;

export function initReminders() {
  if (handlerSet) return;
  handlerSet = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: false,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === "android") {
    Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: i18n.t("reminders.channelName"),
      importance: Notifications.AndroidImportance.DEFAULT,
    }).catch(() => {});
  }
}

/** Asks only when needed. Returns whether reminders can be delivered. */
export async function ensureReminderPermission(): Promise<boolean> {
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    if (!current.canAskAgain) return false;
    const next = await Notifications.requestPermissionsAsync();
    return next.granted;
  } catch {
    return false;
  }
}

function storyTitle(slug: string): string {
  const story = useAppStore.getState().stories.find((s) => s.id === slug || s.apiId === `st-${slug}`);
  return story?.title ?? "";
}

let running: Promise<void> | null = null;
let rerun = false;

/**
 * Replaces every pending reminder with the next week's, based on current state.
 * Calls overlap at launch and on resume; they are serialized so two runs can't
 * both cancel and then both schedule.
 */
export function rescheduleReminders(): Promise<void> {
  if (running) {
    rerun = true;
    return running;
  }
  running = (async () => {
    do {
      rerun = false;
      await scheduleWeek();
    } while (rerun);
  })().finally(() => {
    running = null;
  });
  return running;
}

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

async function scheduleWeek(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const prefs = getReminderPrefs();
    if (!prefs.enabled) return;
    const perm = await Notifications.getPermissionsAsync();
    if (!perm.granted) return;

    const lang: Lang = i18n.language === "es" ? "es" : "en";
    const { hour, minute } = REMINDER_SLOTS[prefs.slot];
    const today = activeProgramToday();
    const now = Date.now();

    for (let k = 0; k < DAYS_AHEAD; k++) {
      const at = new Date();
      at.setDate(at.getDate() + k);
      at.setHours(hour, minute, 0, 0);
      if (at.getTime() <= now + 60_000) continue;

      let content: Notifications.NotificationContentInput;
      if (today) {
        if (k === 0 && today.state === "tomorrow") continue;
        const { program, index } = today;
        const day = program.days[index];
        const title = storyTitle(day.story);
        content = {
          title: program.title[lang],
          body: title
            ? i18n.t("reminders.programBodyStory", { day: index + 1, total: program.days.length, title })
            : i18n.t("reminders.programBody", { day: index + 1, total: program.days.length }),
          data: { url: `/program/${program.id}` },
        };
      } else {
        const verse = getVerseOfTheDay(at, lang);
        content = {
          title: i18n.t("reminders.verseTitle"),
          body: `“${verse.text}” — ${verse.ref}`,
          data: { url: "/verse" },
        };
      }

      await Notifications.scheduleNotificationAsync({
        identifier: `reminder-${dayKey(at)}`,
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: at,
          ...(Platform.OS === "android" ? { channelId: CHANNEL_ID } : {}),
        },
      });
    }
  } catch (e) {
    console.warn("[Reminders] reschedule failed:", e);
  }
}

/** First program start: offer reminders once, at the time picked in onboarding. */
export async function offerRemindersOnce(): Promise<void> {
  const prefs = getReminderPrefs();
  if (prefs.enabled || prefs.asked) return;
  const granted = await ensureReminderPermission();
  setReminderPrefs({ ...prefs, enabled: granted, asked: true });
  await rescheduleReminders();
}

/** Route a tapped reminder points at, if any. */
export function reminderUrl(response: Notifications.NotificationResponse | null): string | null {
  const url = response?.notification.request.content.data?.url;
  return typeof url === "string" && url.startsWith("/") ? url : null;
}
