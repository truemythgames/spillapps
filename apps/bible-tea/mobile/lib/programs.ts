import { create } from "zustand";
import { storage, StorageKeys } from "@/lib/storage";
import { DAILY_VERSES } from "@/lib/daily-verses";
import { trackEvent } from "@/lib/analytics";
import { PROGRAMS, type Program } from "@/lib/programs-data";

export type Lang = "en" | "es";
export type DayState = "done" | "today" | "tomorrow" | "locked";

export interface ProgramProgress {
  startedOn: string;
  /** Local date each day was finished, in day order. */
  done: string[];
  finishedOn?: string | null;
}

interface Persisted {
  active: string | null;
  progress: Record<string, ProgramProgress>;
}

/** Programs unlock by the user's calendar day, not UTC. */
export function localDate(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function getProgram(id: string | null | undefined): Program | undefined {
  return id ? PROGRAMS.find((p) => p.id === id) : undefined;
}

export function isInSeason(program: Program, now = new Date()): boolean {
  if (!program.season) return true;
  const mmdd = localDate(now).slice(5);
  return mmdd >= program.season.from && mmdd <= program.season.to;
}

export function visiblePrograms(now = new Date()): Program[] {
  return PROGRAMS.filter((p) => isInSeason(p, now));
}

export function programVerse(ref: string, lang: Lang): { text: string; ref: string } | null {
  const entry = DAILY_VERSES.find((v) => v.en.ref === ref);
  return entry ? entry[lang] : null;
}

export function isFinished(program: Program, progress?: ProgramProgress): boolean {
  return !!progress && progress.done.length >= program.days.length;
}

export function dayState(program: Program, progress: ProgramProgress | undefined, index: number, today = localDate()): DayState {
  if (!progress) return index === 0 ? "today" : "locked";
  const next = progress.done.length;
  if (index < next) return "done";
  if (index > next || next >= program.days.length) return "locked";
  if (next === 0 || progress.done[next - 1] < today) return "today";
  return "tomorrow";
}

function normalizeStoryId(id: string): string {
  const s = String(id ?? "").trim();
  return s.startsWith("st-") ? s.slice(3) : s;
}

function load(): Persisted {
  const raw = storage.getString(StorageKeys.PROGRAMS);
  if (!raw) return { active: null, progress: {} };
  try {
    const parsed = JSON.parse(raw) as Persisted;
    return { active: parsed.active ?? null, progress: parsed.progress ?? {} };
  } catch {
    return { active: null, progress: {} };
  }
}

function save(state: Persisted) {
  storage.set(StorageKeys.PROGRAMS, JSON.stringify({ active: state.active, progress: state.progress }));
}

interface ProgramStore extends Persisted {
  /** Program just finished; drives the completion card. */
  celebrate: string | null;
  hydrate: () => void;
  start: (id: string) => void;
  leave: () => void;
  recordStoryCompleted: (storyIds: string[]) => void;
  dismissCelebration: () => void;
}

export const useProgramStore = create<ProgramStore>((set, get) => ({
  active: null,
  progress: {},
  celebrate: null,

  hydrate: () => set(load()),

  start: (id) => {
    const program = getProgram(id);
    if (!program) return;
    const progress = { ...get().progress };
    const existing = progress[id];
    if (!existing || isFinished(program, existing)) {
      progress[id] = { startedOn: localDate(), done: [], finishedOn: null };
    }
    const next = { active: id, progress };
    save(next);
    set(next);
    trackEvent("program_started", { program_id: id, restarted: !!existing });
  },

  leave: () => {
    const next = { active: null, progress: get().progress };
    save(next);
    set(next);
  },

  recordStoryCompleted: (storyIds) => {
    const { active, progress } = get();
    const program = getProgram(active);
    if (!program || !active) return;
    const current = progress[active];
    if (!current || isFinished(program, current)) return;
    const index = current.done.length;
    const ids = storyIds.map(normalizeStoryId);
    if (!ids.includes(program.days[index].story)) return;
    const today = localDate();
    if (dayState(program, current, index, today) !== "today") return;

    const done = [...current.done, today];
    const finished = done.length >= program.days.length;
    const updated: ProgramProgress = { ...current, done, finishedOn: finished ? today : null };
    const next = { active, progress: { ...progress, [active]: updated } };
    save(next);
    set({ ...next, celebrate: finished ? active : get().celebrate });
    trackEvent("program_day_completed", { program_id: active, day: index + 1 });
    if (finished) trackEvent("program_completed", { program_id: active });
  },

  dismissCelebration: () => set({ celebrate: null }),
}));

/** Today's unit for the active program, or null when nothing is due. */
export function activeProgramToday(): { program: Program; index: number; state: DayState } | null {
  const { active, progress } = useProgramStore.getState();
  const program = getProgram(active);
  if (!program || !active) return null;
  const p = progress[active];
  if (isFinished(program, p)) return null;
  const index = p?.done.length ?? 0;
  return { program, index, state: dayState(program, p, index) };
}
