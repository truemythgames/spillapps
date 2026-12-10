import { create } from "zustand";
import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
  type AudioStatus,
} from "expo-audio";
import { storage, StorageKeys, findLocalProgress, setLocalProgress, recordStreakCheckIn, recordPrayerStreakCheckIn, isPrayerPlayerId, listHasId } from "@/lib/storage";
import { api } from "@/lib/api";
import { useAppStore } from "./app";

type StatusLike = Pick<AudioStatus, "isLoaded" | "currentTime" | "duration" | "isBuffering" | "playing" | "didJustFinish">;

let player: AudioPlayer | null = null;
let statusSub: { remove: () => void } | null = null;
let lastStatusPlaying: boolean | null = null;
let lastSavedPosition = 0;
let completingStoryId: string | null = null;
let seekTargetSec: number | null = null;
let playGen = 0;
const SAVE_INTERVAL_SEC = 5;
const STATUS_INTERVAL_MS = 250;
const LOAD_TIMEOUT_MS = 20000;
export const SKIP_SECONDS = 10;

const AUDIO_MODE = {
  playsInSilentMode: true,
  shouldPlayInBackground: true,
  interruptionMode: "doNotMix",
} as const;

function beginSeek(next: number) {
  seekTargetSec = next;
  lastSavedPosition = next;
}

function shouldDropStatusTick(position: number) {
  if (seekTargetSec == null) return false;
  if (Math.abs(position - seekTargetSec) > 1.25) return true;
  seekTargetSec = null;
  return false;
}

async function applyNativeSeek(next: number) {
  if (!player) return;
  try {
    await player.seekTo(next);
  } catch {}
}

function releasePlayer() {
  statusSub?.remove();
  statusSub = null;
  lastStatusPlaying = null;
  if (!player) return;
  const p = player;
  player = null;
  try { p.pause(); } catch {}
  try { p.remove(); } catch {}
}

function durationFromStatus(status: StatusLike): number {
  const sec = Number(status?.duration);
  if (Number.isFinite(sec) && sec >= 0.5) return sec;
  return 0;
}

function statusFromPlayer(p: AudioPlayer): StatusLike {
  return {
    isLoaded: p.isLoaded,
    currentTime: p.currentTime,
    duration: p.duration,
    isBuffering: p.isBuffering,
    playing: p.playing,
    didJustFinish: false,
  };
}

function adoptDuration(incoming: number, current: number) {
  if (!(incoming > 0)) return current;
  if (!(current > 0)) return incoming;
  if (incoming < current * 0.5) return current;
  return Math.max(incoming, current);
}

function knownDurationFrom(savedDur: number, catalogDur: number) {
  if (catalogDur >= 5) {
    if (savedDur >= catalogDur * 0.5) return Math.max(savedDur, catalogDur);
    return catalogDur;
  }
  return savedDur >= 5 ? savedDur : 0;
}

function applyStatus(status: StatusLike, gen: number, source: "callback" | "poll") {
  if (gen !== playGen) return;
  if (!status?.isLoaded) return;
  const pos = Number(status.currentTime || 0);
  const dur = durationFromStatus(status);
  usePlayerStore.getState().updatePosition(pos, dur);
  if (status.isBuffering !== undefined) {
    usePlayerStore.getState().setBuffering(!!status.isBuffering);
  }
  if (status.didJustFinish && source === "callback") {
    if (dur <= 0 && pos < 1) return;
    lastStatusPlaying = false;
    usePlayerStore.getState().setPlaying(false);
    try { player?.pause(); } catch {}
    usePlayerStore.getState().completeCurrent();
    return;
  }
  // Lock screen, headphone and interruption (calls, Siri) play/pause act on
  // the native player directly; mirror those transitions into the store.
  if (source === "callback" && typeof status.playing === "boolean") {
    const prev = lastStatusPlaying;
    lastStatusPlaying = status.playing;
    if (prev === null || prev === status.playing) return;
    const store = usePlayerStore.getState();
    if (!status.playing && store.isPlaying && !status.isBuffering) {
      store.setPlaying(false);
      store.syncProgress();
    } else if (status.playing && !store.isPlaying) {
      store.setPlaying(true);
    }
  }
}

async function pumpStatus(gen: number) {
  while (gen === playGen && player) {
    try {
      applyStatus(statusFromPlayer(player), gen, "poll");
    } catch {}
    await new Promise((r) => setTimeout(r, STATUS_INTERVAL_MS));
  }
}

async function waitUntilLoaded(p: AudioPlayer, gen: number): Promise<boolean> {
  const started = Date.now();
  while (gen === playGen) {
    if (p.isLoaded) return true;
    if (Date.now() - started > LOAD_TIMEOUT_MS) return false;
    await new Promise((r) => setTimeout(r, 50));
  }
  return false;
}

/** A listen counts as completed once the playhead reaches this fraction. */
export const COMPLETED_FRACTION = 0.95;

function lockScreenMetadata(story: any, speaker: any) {
  return {
    title: story?.title ?? "Bible Tea",
    artist: speaker?.name ?? "Bible Tea",
    artworkUrl: story?.cover_image_url ?? undefined,
  };
}

interface PlayerState {
  currentStory: any | null;
  currentSpeaker: any | null;
  audioUrl: string | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  isBuffering: boolean;
  playbackSpeed: number;

  play: (story: any, speaker: any, audioUrl: string) => Promise<void>;
  stop: () => Promise<void>;
  pause: () => Promise<void>;
  resume: () => Promise<void>;
  seekTo: (position: number) => Promise<void>;
  skipForward: (seconds?: number) => Promise<void>;
  skipBackward: (seconds?: number) => Promise<void>;
  setSpeed: (speed: number) => void;
  updatePosition: (position: number, duration: number) => void;
  setBuffering: (buffering: boolean) => void;
  setPlaying: (playing: boolean) => void;
  hideMini: boolean;
  setHideMini: (hide: boolean) => void;
  syncProgress: () => Promise<void>;
  completeCurrent: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentStory: null,
  currentSpeaker: null,
  audioUrl: null,
  isPlaying: false,
  position: 0,
  duration: 0,
  isBuffering: false,
  playbackSpeed: storage.getNumber(StorageKeys.PLAYBACK_SPEED) || 1.0,

  play: async (story, speaker, audioUrl) => {
    const gen = ++playGen;
    try {
      const prev = get();
      if (prev.currentStory && prev.currentStory.id !== story.id && prev.position > 0) {
        const wasCompleted = listHasId(useAppStore.getState().completedStoryIds, prev.currentStory.id, ...(prev.currentStory.progressAliases ?? []));
        const done = wasCompleted || (prev.duration > 0 && prev.position / prev.duration >= COMPLETED_FRACTION);
        setLocalProgress(prev.currentStory.id, prev.position, done, prev.duration);
      }

      const aliases = Array.isArray(story.progressAliases) ? story.progressAliases : [];
      const savedProgress = findLocalProgress(story.id, ...aliases);
      const startSec = savedProgress && !savedProgress.completed && savedProgress.position > 0
        ? savedProgress.position
        : 0;
      const catalogDur = Number(story.duration_seconds) || 0;
      const savedDur = Number(savedProgress?.duration) || 0;
      const knownDuration = knownDurationFrom(savedDur, catalogDur);

      releasePlayer();
      if (gen !== playGen) return;

      lastSavedPosition = startSec;
      completingStoryId = null;
      seekTargetSec = null;

      set({
        currentStory: story,
        currentSpeaker: speaker,
        audioUrl,
        isPlaying: false,
        isBuffering: true,
        position: startSec,
        duration: knownDuration,
      });

      storage.set(
        StorageKeys.LAST_PLAYED_STORY,
        JSON.stringify({ storyId: story.id, speakerId: speaker.id })
      );

      await setAudioModeAsync(AUDIO_MODE);

      const newPlayer = createAudioPlayer({ uri: audioUrl }, { updateInterval: STATUS_INTERVAL_MS });
      if (gen !== playGen) {
        try { newPlayer.remove(); } catch {}
        return;
      }
      player = newPlayer;
      statusSub = newPlayer.addListener("playbackStatusUpdate", (status) => applyStatus(status, gen, "callback"));

      const loaded = await waitUntilLoaded(newPlayer, gen);
      if (gen !== playGen) return;
      if (!loaded) throw new Error("Audio did not load");

      if (startSec > 0) {
        beginSeek(startSec);
        try { await newPlayer.seekTo(startSec); } catch {}
      }
      if (gen !== playGen) return;
      newPlayer.setPlaybackRate(get().playbackSpeed, "high");
      newPlayer.play();
      lastStatusPlaying = true;
      try {
        newPlayer.setActiveForLockScreen(true, lockScreenMetadata(story, speaker), {
          showSeekForward: true,
          showSeekBackward: true,
          seekForwardIntervalSeconds: SKIP_SECONDS,
          seekBackwardIntervalSeconds: SKIP_SECONDS,
        });
      } catch {}

      const loadedDuration = adoptDuration(durationFromStatus(statusFromPlayer(newPlayer)), knownDuration);
      set({
        isPlaying: true,
        isBuffering: false,
        duration: adoptDuration(loadedDuration, get().duration),
      });
      void pumpStatus(gen);
    } catch (err) {
      console.warn("[Player] Audio playback error:", err);
      if (gen === playGen) {
        releasePlayer();
        set({ isBuffering: false, isPlaying: false });
      }
    }
  },

  stop: async () => {
    playGen += 1;
    const { currentStory: s, currentSpeaker: sp, position: pos, duration: dur } = get();
    if (s && pos > 0) {
      const wasCompleted = listHasId(useAppStore.getState().completedStoryIds, s.id, ...(s.progressAliases ?? []));
      const done = wasCompleted || (dur > 0 && pos / dur >= COMPLETED_FRACTION);
      setLocalProgress(s.id, pos, done, dur);
      useAppStore.getState().bumpProgress();
      if (done) {
        useAppStore.getState().markCompleted(s.id);
        if (isPrayerPlayerId(s.id)) {
          recordPrayerStreakCheckIn();
        } else {
          const localStreak = recordStreakCheckIn();
          useAppStore.setState({
            streak: { current_streak: localStreak.currentStreak, max_streak: localStreak.longestStreak, last_listen_date: localStreak.lastCheckIn },
          });
        }
      }
      if (sp && !isPrayerPlayerId(s.id)) {
        api.updateProgress(s.id, { speaker_id: sp.id, position_seconds: pos, completed: done }).catch(() => {});
      }
    }
    releasePlayer();
    set({
      currentStory: null,
      currentSpeaker: null,
      audioUrl: null,
      isPlaying: false,
      position: 0,
      duration: 0,
    });
  },

  pause: async () => {
    lastStatusPlaying = false;
    try { player?.pause(); } catch {}
    set({ isPlaying: false, isBuffering: false });
    get().syncProgress();
  },

  resume: async () => {
    const { position, duration } = get();
    const nearEnd = duration > 0 && position >= Math.max(0, duration - 0.75);
    const pos = nearEnd ? 0 : position;
    if (nearEnd) completingStoryId = null;
    beginSeek(pos);
    set({ position: pos, isPlaying: true });
    lastStatusPlaying = true;
    if (player) {
      try { await player.seekTo(pos); } catch {}
      try { player.play(); } catch {}
    }
  },

  seekTo: async (seconds) => {
    const duration = get().duration;
    const next =
      duration > 0 ? Math.max(0, Math.min(seconds, duration)) : Math.max(0, seconds);
    beginSeek(next);
    set({ position: next });
    await applyNativeSeek(next);
  },

  skipForward: async (seconds = SKIP_SECONDS) => {
    const { position, duration } = get();
    const newPos = duration > 0 ? Math.min(position + seconds, duration) : position + seconds;
    await get().seekTo(newPos);
  },

  skipBackward: async (seconds = SKIP_SECONDS) => {
    const { position } = get();
    await get().seekTo(Math.max(position - seconds, 0));
  },

  setSpeed: (speed) => {
    try { player?.setPlaybackRate(speed, "high"); } catch {}
    storage.set(StorageKeys.PLAYBACK_SPEED, speed);
    set({ playbackSpeed: speed });
  },

  updatePosition: (position, duration) => {
    const prevDuration = get().duration;
    const nextDuration = adoptDuration(duration, prevDuration);
    if (shouldDropStatusTick(position)) {
      if (nextDuration > 0 && nextDuration !== prevDuration) {
        set({ duration: nextDuration });
      }
      return;
    }
    // Only freeze the playhead after the user paused. During load
    // (buffering) we still need duration + position or the bar stays at 0.
    if (!get().isPlaying && !get().isBuffering) {
      if (nextDuration > 0 && nextDuration !== prevDuration) {
        set({ duration: nextDuration });
      }
      return;
    }
    const clamped =
      nextDuration > 0 ? Math.max(0, Math.min(position, nextDuration)) : Math.max(0, position);
    set({ position: clamped, duration: nextDuration });
    const state = get();
    if (!state.currentStory || nextDuration < 5) return;
    const catalog = Number(state.currentStory.duration_seconds) || 0;
    if (catalog >= 5 && nextDuration < catalog * 0.5) return;
    if (clamped / nextDuration >= COMPLETED_FRACTION) {
      get().completeCurrent();
      return;
    }
    if (state.isPlaying && clamped > 0) {
      if (Math.abs(clamped - lastSavedPosition) >= SAVE_INTERVAL_SEC) {
        lastSavedPosition = clamped;
        setLocalProgress(state.currentStory.id, clamped, false, Math.max(nextDuration, catalog));
        useAppStore.getState().bumpProgress();
      }
    }
  },

  setBuffering: (buffering) => set({ isBuffering: buffering }),
  setPlaying: (playing) => set({ isPlaying: playing }),
  hideMini: false,
  setHideMini: (hide) => set({ hideMini: hide }),

  completeCurrent: () => {
    const { currentStory, currentSpeaker, position, duration, isPlaying } = get();
    if (!currentStory) return;
    if (completingStoryId === currentStory.id) return;
    completingStoryId = currentStory.id;

    const end = duration > 0 ? duration : Math.max(position, 0);
    // Natural finish already paused. The 95% mark only records completion —
    // do not jump the bar or freeze controls while audio is still playing.
    if (!isPlaying) {
      set({ position: end, isPlaying: false });
    }

    const wasNew = !listHasId(useAppStore.getState().completedStoryIds, currentStory.id, ...(currentStory.progressAliases ?? []));
    setLocalProgress(currentStory.id, isPlaying ? position : end, true, end || duration);
    lastSavedPosition = end;
    useAppStore.getState().markCompleted(currentStory.id);
    if (wasNew && isPrayerPlayerId(currentStory.id)) {
      recordPrayerStreakCheckIn();
    } else if (wasNew) {
      const localStreak = recordStreakCheckIn();
      useAppStore.setState({
        streak: {
          current_streak: localStreak.currentStreak,
          max_streak: localStreak.longestStreak,
          last_listen_date: localStreak.lastCheckIn,
        },
      });
    }
    useAppStore.getState().bumpProgress();
    if (currentSpeaker && !isPrayerPlayerId(currentStory.id)) {
      api
        .updateProgress(currentStory.id, {
          speaker_id: currentSpeaker.id,
          position_seconds: end,
          completed: true,
        })
        .catch(() => {});
    }
  },

  syncProgress: async () => {
    const { currentStory, currentSpeaker, position, duration } = get();
    if (!currentStory || !currentSpeaker) return;

    const wasCompleted = listHasId(useAppStore.getState().completedStoryIds, currentStory.id, ...(currentStory.progressAliases ?? []));
    const completed = wasCompleted || (duration > 0 && position / duration >= COMPLETED_FRACTION);
    // Never persist a 0:00 snapshot after finish — that is what made
    // a just-ended story look like 0% done.
    if (!completed && position <= 0) return;
    setLocalProgress(currentStory.id, position, completed, duration);
    useAppStore.getState().bumpProgress();

    if (completed) {
      useAppStore.getState().markCompleted(currentStory.id);
      if (isPrayerPlayerId(currentStory.id)) {
        recordPrayerStreakCheckIn();
      } else {
        const localStreak = recordStreakCheckIn();
        useAppStore.setState({
          streak: {
            current_streak: localStreak.currentStreak,
            max_streak: localStreak.longestStreak,
            last_listen_date: localStreak.lastCheckIn,
          },
        });
      }
    }

    if (isPrayerPlayerId(currentStory.id)) return;

    try {
      await api.updateProgress(currentStory.id, {
        speaker_id: currentSpeaker.id,
        position_seconds: position,
        completed,
      });
      if (completed) {
        const streakRes = await api.streakCheckin();
        useAppStore.setState({
          streak: { ...useAppStore.getState().streak, ...streakRes },
        });
      }
    } catch {
      // offline — local progress saved, will sync later
    }
  },
}));

export async function setupPlayer() {
  try {
    await setAudioModeAsync(AUDIO_MODE);
  } catch {}
}
