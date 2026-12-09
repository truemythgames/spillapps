import { getVerseTopics } from "./verse-topics";

/**
 * Verse pool for /random-bible-verse/. Source: src/content/random-verses.json,
 * World English Bible (public domain) text fetched from bible-api.com.
 */

export interface RandomVerse {
  ref: string;
  text: string;
  topics: string[];
}

export const RANDOM_TOPICS: { slug: string; label: string }[] = [
  { slug: "love", label: "Love" },
  { slug: "hope", label: "Hope" },
  { slug: "strength", label: "Strength" },
  { slug: "peace", label: "Peace" },
  { slug: "anxiety", label: "Anxiety" },
  { slug: "faith", label: "Faith" },
  { slug: "encouragement", label: "Encouragement" },
  { slug: "forgiveness", label: "Forgiveness" },
  { slug: "healing", label: "Healing" },
  { slug: "grief", label: "Grief" },
  { slug: "gratitude", label: "Gratitude" },
  { slug: "wisdom", label: "Wisdom" },
  { slug: "courage", label: "Courage" },
  { slug: "protection", label: "Protection" },
  { slug: "friendship", label: "Friendship" },
  { slug: "morning", label: "Morning" },
];

const files = import.meta.glob<RandomVerse[]>("../content/random-verses.json", { import: "default", eager: true });

let cache: RandomVerse[] | null = null;

/** WEB verses that begin mid-sentence ("if my people…") are capitalized for display on their own. */
export function getRandomVerses(): RandomVerse[] {
  cache ??= (Object.values(files)[0] ?? []).map((v) => ({
    ...v,
    text: v.text.replace(/^(["']?)([a-z])/, (_, q: string, c: string) => q + c.toUpperCase()),
  }));
  return cache;
}

/** Topic slugs that also have a /verses/<slug>/ hub page. */
export function topicHubSlugs(): Set<string> {
  return new Set(getVerseTopics().map((t) => t.slug));
}
