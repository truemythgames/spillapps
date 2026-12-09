import type { Locale } from "./i18n";
import { parseLongform, type Guide } from "./guides";

/**
 * Optional long-form content under a verse topic page, for topics that compete
 * on head queries (e.g. /verses/strength/ for "bible verse of the day about
 * strength"). File: src/content/verse-pages/<topic-slug>.<locale>.md, same
 * format as a guide (see guides.ts). Only the Quick Answer, sections and
 * Questions are used; title and description stay in verse-topics.ts.
 */

const files = import.meta.glob<string>("../content/verse-pages/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const pages = new Map<string, Guide>();
for (const [path, raw] of Object.entries(files)) {
  const m = path.match(/([^/]+)\.(en|es)\.md$/);
  if (m) pages.set(`${m[1]}.${m[2]}`, parseLongform(m[1], raw, m[2] as Locale));
}

export function getVersePage(slug: string, locale: Locale): Guide | null {
  return pages.get(`${slug}.${locale}`) ?? null;
}
