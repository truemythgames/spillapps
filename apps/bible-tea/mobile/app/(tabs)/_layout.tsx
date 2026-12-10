import { Platform } from "react-native";
import { useRouter, Tabs } from "expo-router";
import { NativeTabs } from "expo-router/native-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useAppStore } from "@/stores/app";

const GATED_TABS = new Set(["explore", "playlists", "prayers", "profile"]);
const TAB_ORDER = ["index", "explore", "prayers", "playlists", "profile"] as const;
const CREAM = "#E8D6B8";

const IOS_ICONS = {
  index: { default: "house", selected: "house.fill" },
  explore: { default: "book", selected: "book.fill" },
  prayers: { default: "heart", selected: "heart.fill" },
  playlists: { default: "safari", selected: "safari.fill" },
  profile: { default: "sparkles", selected: "sparkles" },
} as const;

const ANDROID_ICONS: Record<
  string,
  { default: keyof typeof Ionicons.glyphMap; selected: keyof typeof Ionicons.glyphMap }
> = {
  index: { default: "home-outline", selected: "home" },
  explore: { default: "book-outline", selected: "book" },
  prayers: { default: "heart-outline", selected: "heart" },
  playlists: { default: "compass-outline", selected: "compass" },
  profile: { default: "chatbubble-ellipses-outline", selected: "chatbubble-ellipses" },
};

function useTabLabels() {
  const { t } = useTranslation();
  return {
    index: t("tabs.home"),
    explore: t("tabs.stories"),
    prayers: t("tabs.prayers"),
    playlists: t("tabs.discover"),
    profile: t("tabs.chat"),
  } as Record<(typeof TAB_ORDER)[number], string>;
}

function IosTabLayout() {
  const labels = useTabLabels();
  const router = useRouter();
  const isSubscribed = useAppStore((s) => s.isSubscribed);

  return (
    <NativeTabs tintColor={CREAM} minimizeBehavior="never">
      {TAB_ORDER.map((name) => {
        const locked = GATED_TABS.has(name) && !isSubscribed;
        return (
          <NativeTabs.Trigger
            key={name}
            name={name}
            disabled={locked}
            listeners={{
              tabPress: () => {
                if (locked) router.push("/paywall");
              },
            }}
          >
            <NativeTabs.Trigger.Icon sf={IOS_ICONS[name]} />
            <NativeTabs.Trigger.Label>{labels[name]}</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
        );
      })}
    </NativeTabs>
  );
}

function AndroidTabLayout() {
  const labels = useTabLabels();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isSubscribed = useAppStore((s) => s.isSubscribed);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: CREAM,
        tabBarInactiveTintColor: "rgba(232,214,184,0.45)",
        tabBarStyle: {
          backgroundColor: "#0F0D0B",
          borderTopColor: "rgba(232,214,184,0.14)",
          height: 56 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      {TAB_ORDER.map((name) => {
        const icons = ANDROID_ICONS[name];
        return (
          <Tabs.Screen
            key={name}
            name={name}
            options={{
              title: labels[name],
              tabBarIcon: ({ color, focused }) => (
                <Ionicons
                  name={focused ? icons.selected : icons.default}
                  size={22}
                  color={color as string}
                />
              ),
            }}
            listeners={{
              tabPress: (e) => {
                if (GATED_TABS.has(name) && !isSubscribed) {
                  e.preventDefault();
                  router.push("/paywall");
                }
              },
            }}
          />
        );
      })}
    </Tabs>
  );
}

export default function TabLayout() {
  return Platform.OS === "ios" ? <IosTabLayout /> : <AndroidTabLayout />;
}
