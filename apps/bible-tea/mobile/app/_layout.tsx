import "@/lib/i18n";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Stack, usePathname, router } from "expo-router";
import * as Linking from "expo-linking";
import { StatusBar } from "expo-status-bar";
import { MiniPlayer } from "@/components/MiniPlayer";
import { usePlayerStore } from "@/stores/player";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useAppStore } from "@/stores/app";
import { setupPlayer } from "@/stores/player";
import { colors } from "@/lib/theme";
import { storage, StorageKeys, hydrateStorage } from "@/lib/storage";
import { recordReturningLaunch } from "@/lib/review";
import { initPurchases } from "@/lib/purchases";
import { initAnalytics } from "@/lib/analytics";
import { getSession } from "@/lib/identity";
import { UpdatePrompt } from "@/components/UpdatePrompt";
import { storyIdFromUrl } from "@/lib/widget-linking";
import { AppState } from "react-native";
import * as Notifications from "expo-notifications";
import { useProgramStore } from "@/lib/programs";
import { initReminders, rescheduleReminders, reminderUrl } from "@/lib/reminders";
import { syncWidgetData } from "@/lib/widget";
import { ProgramComplete } from "@/components/ProgramComplete";

SplashScreen.preventAutoHideAsync();

/** Widget and reminder taps can arrive before navigation is mounted, so they queue here. */
let pendingWidgetStoryId: string | null = null;
let pendingReminderUrl: string | null = null;
let navReady = false;
let currentPathname = "";

function goToStory(storyId: string) {
  // Delay so the root Stack is mounted before we navigate.
  setTimeout(() => {
    const target = `/story/${storyId}`;
    // expo-router resolves bibletea:///story/<id> by itself; only step in
    // when it didn't, otherwise the screen gets pushed twice.
    if (currentPathname === target) return;
    router.push(target as any);
  }, 400);
}

function handleWidgetUrl(url: string | null) {
  if (!url) return;
  const storyId = storyIdFromUrl(url);
  if (!storyId) return;
  if (navReady && storage.getBoolean(StorageKeys.HAS_ONBOARDED)) {
    goToStory(storyId);
  } else {
    pendingWidgetStoryId = storyId;
  }
}

function goToUrl(url: string) {
  setTimeout(() => {
    if (currentPathname === url) return;
    router.push(url as any);
  }, 400);
}

const handledReminders = new Set<string>();
const COLD_START_TAP_WINDOW_MS = 10 * 60 * 1000;

function handleReminderResponse(response: Notifications.NotificationResponse | null) {
  const url = reminderUrl(response);
  if (!url || !response) return;
  const key = response.notification.request.identifier;
  if (handledReminders.has(key)) return;
  handledReminders.add(key);
  if (!navReady && Date.now() - response.notification.date > COLD_START_TAP_WINDOW_MS) return;
  if (navReady && storage.getBoolean(StorageKeys.HAS_ONBOARDED)) {
    goToUrl(url);
  } else {
    pendingReminderUrl = url;
  }
}

export default function RootLayout() {
  const [hydrated, setHydrated] = useState(false);
  const [appReady, setAppReady] = useState(false);
  const loadInitialData = useAppStore((s) => s.loadInitialData);
  const loadUserData = useAppStore((s) => s.loadUserData);
  const refreshSubscription = useAppStore((s) => s.refreshSubscription);
  const pathname = usePathname();
  const currentStory = usePlayerStore((s) => s.currentStory);
  const storyCount = useAppStore((s) => s.stories.length);
  const hideMiniPlayer = usePlayerStore((s) => s.hideMini);
  const setHideMini = usePlayerStore((s) => s.setHideMini);

  useEffect(() => {
    currentPathname = pathname;
    if (hideMiniPlayer && !pathname.startsWith("/story")) {
      setHideMini(false);
    }
  }, [pathname]);

  const [fontsLoaded] = useFonts({
    "Inter-Regular": require("@/assets/fonts/Inter-Regular.ttf"),
    "Inter-Medium": require("@/assets/fonts/Inter-Medium.ttf"),
    "Inter-SemiBold": require("@/assets/fonts/Inter-SemiBold.ttf"),
    "Inter-Bold": require("@/assets/fonts/Inter-Bold.ttf"),
    "PlayfairDisplay-Medium": require("@/assets/fonts/PlayfairDisplay-Medium.ttf"),
    "PlayfairDisplay-Bold": require("@/assets/fonts/PlayfairDisplay-Bold.ttf"),
  });

  useEffect(() => {
    async function init() {
      await hydrateStorage();
      useProgramStore.getState().hydrate();
      initReminders();
      if (storage.getBoolean(StorageKeys.HAS_ONBOARDED)) {
        recordReturningLaunch();
      }
      setHydrated(true);
      loadInitialData();
      try {
        await Promise.all([
          setupPlayer(),
          initPurchases(),
          initAnalytics(),
          getSession(),
        ]);
      } finally {
        setAppReady(true);
      }
    }
    init().catch(() => setAppReady(true));
  }, []);

  useEffect(() => {
    Linking.getInitialURL().then(handleWidgetUrl);
    const sub = Linking.addEventListener("url", ({ url }) =>
      handleWidgetUrl(url),
    );
    return () => sub.remove();
  }, []);

  useEffect(() => {
    Notifications.getLastNotificationResponseAsync().then(handleReminderResponse).catch(() => {});
    const sub = Notifications.addNotificationResponseReceivedListener(handleReminderResponse);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!appReady || !fontsLoaded) return;
    if (!storage.getBoolean(StorageKeys.HAS_ONBOARDED)) return;
    navReady = true;
    if (pendingWidgetStoryId) {
      const id = pendingWidgetStoryId;
      pendingWidgetStoryId = null;
      goToStory(id);
    } else if (pendingReminderUrl) {
      const url = pendingReminderUrl;
      pendingReminderUrl = null;
      goToUrl(url);
    }
  }, [appReady, fontsLoaded]);

  useEffect(() => {
    if (!appReady) return;
    loadUserData();
    refreshSubscription();
    rescheduleReminders();
    const unsubscribe = useProgramStore.subscribe((state, prev) => {
      if (state.active === prev.active && state.progress === prev.progress) return;
      rescheduleReminders();
      syncWidgetData();
    });
    const appStateSub = AppState.addEventListener("change", (next) => {
      if (next === "active") rescheduleReminders();
    });
    return () => {
      unsubscribe();
      appStateSub.remove();
    };
  }, [appReady]);

  useEffect(() => {
    if (appReady && storyCount > 0) rescheduleReminders();
  }, [appReady, storyCount > 0]);

  useEffect(() => {
    if (fontsLoaded && appReady) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, appReady]);

  useEffect(() => {
    if (!appReady || !fontsLoaded) return;
    if (storage.getBoolean(StorageKeys.HAS_ONBOARDED)) return;
    if (pathname === "/onboarding") return;
    router.replace("/onboarding");
  }, [appReady, fontsLoaded, pathname]);

  if (!hydrated) return null;

  const hasOnboarded = storage.getBoolean(StorageKeys.HAS_ONBOARDED);
  const hideMini = pathname === "/player" || pathname === "/onboarding" || pathname === "/paywall" || pathname === "/post-purchase";
  const ready = fontsLoaded && appReady;

  return (
    <View style={{ flex: 1, backgroundColor: "#0A0A0F" }}>
      {ready ? (
        <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
          <UpdatePrompt />
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
              animation: "none",
            }}
            initialRouteName={hasOnboarded ? "(tabs)" : "onboarding"}
          >
            <Stack.Screen name="onboarding" />
            <Stack.Screen
              name="paywall"
              options={{
                animation: "slide_from_bottom",
                presentation: "fullScreenModal",
                gestureEnabled: false,
              }}
            />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="unlock"
              options={{ animation: "slide_from_bottom", presentation: "fullScreenModal" }}
            />
            <Stack.Screen
              name="special-offer"
              options={{
                animation: "slide_from_bottom",
                presentation: "fullScreenModal",
                gestureEnabled: false,
              }}
            />
            <Stack.Screen
              name="post-purchase"
              options={{
                animation: "fade",
                presentation: "fullScreenModal",
                gestureEnabled: false,
              }}
            />
            <Stack.Screen
              name="story/[id]"
              options={{ animation: "slide_from_bottom" }}
            />
            <Stack.Screen
              name="player"
              options={{
                animation: "slide_from_bottom",
                presentation: "modal",
              }}
            />
            <Stack.Screen
              name="season/[id]"
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="playlist/[id]"
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="liked"
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="completed"
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="verse"
              options={{ animation: "slide_from_bottom" }}
            />
            <Stack.Screen
              name="character/[name]"
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="characters"
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="collection"
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="testament/[id]"
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="chat"
              options={{ animation: "slide_from_bottom" }}
            />
            <Stack.Screen
              name="programs"
              options={{ animation: "slide_from_right" }}
            />
            <Stack.Screen
              name="program/[id]"
              options={{ animation: "slide_from_right" }}
            />
          </Stack>
          {currentStory && !hideMini && !hideMiniPlayer && <MiniPlayer />}
          {pathname !== "/player" && pathname !== "/paywall" && <ProgramComplete />}
        </GestureHandlerRootView>
      ) : (
        <View style={{ flex: 1, backgroundColor: "#0A0A0F" }} />
      )}
    </View>
  );
}
