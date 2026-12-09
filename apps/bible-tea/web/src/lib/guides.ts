import type { Locale } from "./i18n";

/**
 * Long-form guide pages. English: src/content/guides/<slug>.md, served at
 * /<slug>/. Spanish: src/content/guides/es/<slug>.md, served at /es/<slug>/,
 * with `en: <english-slug>` in the frontmatter to pair it for hreflang.
 * Not every English guide has a Spanish twin.
 *
 * Why this exists: the landing pages in landing-copy.ts are short app-intent
 * pages. Head queries like "bible in a year" (22k/mo) or "how to read the
 * bible" (12k/mo) want a full answer, so these pages are written guides that
 * link into the story catalog.
 *
 * File format:
 *
 *   ---
 *   title: Bible in a Year — 52-Week Reading Plan | Bible Tea
 *   description: meta description
 *   h1: Bible in a Year
 *   breadcrumb: Bible in a Year
 *   subtitle: line under the H1
 *   updated: 2026-12-09
 *   featured: story-id, story-id, ...
 *   ---
 *   ## Quick Answer
 *   2–3 sentence answer (shown in the highlighted box)
 *   ## Any section
 *   markdown
 *   ## Questions
 *   ### A question people search?
 *   answer paragraph(s)
 */

export interface GuideFaq {
  q: string;
  /** Markdown answer (may contain multiple paragraphs). */
  a: string;
  /** First paragraph, plain text — used in FAQPage JSON-LD. */
  aPlain: string;
}

export interface GuideSection {
  heading: string;
  /** Markdown */
  body: string;
}

export interface Guide {
  slug: string;
  locale: Locale;
  /** Slug of the same guide in the other locale, if one exists. */
  enSlug: string | null;
  esSlug: string | null;
  title: string;
  description: string;
  h1: string;
  breadcrumb: string;
  subtitle: string;
  updated: string;
  featuredIds: string[];
  quickAnswer: string;
  sections: GuideSection[];
  faqs: GuideFaq[];
  wordCount: number;
}

const enFiles = import.meta.glob<string>("../content/guides/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});
const esFiles = import.meta.glob<string>("../content/guides/es/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

function stripMarkdown(md: string): string {
  return md
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^>\s?/gm, "")
    .replace(/^\|.*\|$/gm, (row) => row.replace(/\|/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

export function parseLongform(slug: string, raw: string, locale: Locale): Guide {
  let body = raw.replace(/\r\n/g, "\n");
  const meta: Record<string, string> = {};
  const fm = body.match(/^---\n([\s\S]*?)\n---\n/);
  if (fm) {
    for (const line of fm[1].split("\n")) {
      const idx = line.indexOf(":");
      if (idx <= 0) continue;
      const value = line.slice(idx + 1).trim();
      meta[line.slice(0, idx).trim()] = /^".*"$/.test(value) ? JSON.parse(value) : value;
    }
    body = body.slice(fm[0].length);
  }

  let quickAnswer = "";
  const sections: GuideSection[] = [];
  const faqs: GuideFaq[] = [];
  const parts = body.split(/^## (.+)$/m);
  for (let i = 1; i < parts.length; i += 2) {
    const heading = parts[i].trim();
    const content = (parts[i + 1] ?? "").trim();
    const key = heading.toLowerCase();
    if (key === "quick answer") {
      quickAnswer = stripMarkdown(content);
    } else if (key === "questions") {
      const qParts = content.split(/^### (.+)$/m);
      for (let j = 1; j < qParts.length; j += 2) {
        const a = (qParts[j + 1] ?? "").trim();
        const firstPara = a.split(/\n\s*\n/)[0] ?? "";
        faqs.push({ q: qParts[j].trim(), a, aPlain: stripMarkdown(firstPara) });
      }
    } else {
      sections.push({ heading, body: content });
    }
  }

  const guide: Guide = {
    slug,
    locale,
    enSlug: locale === "en" ? slug : meta.en || null,
    esSlug: locale === "es" ? slug : null,
    title: meta.title ?? "",
    description: meta.description ?? "",
    h1: meta.h1 ?? meta.title ?? "",
    breadcrumb: meta.breadcrumb ?? meta.h1 ?? "",
    subtitle: meta.subtitle ?? "",
    updated: meta.updated ?? "2026-12-09",
    featuredIds: (meta.featured ?? "").split(",").map((s) => s.trim()).filter(Boolean),
    quickAnswer,
    sections,
    faqs,
    wordCount: 0,
  };
  guide.wordCount = stripMarkdown(
    [quickAnswer, ...sections.map((s) => `${s.heading} ${s.body}`), ...faqs.map((f) => `${f.q} ${f.a}`)].join(" "),
  ).split(" ").length;
  return guide;
}

let cache: Record<Locale, Guide[]> | null = null;

function load(files: Record<string, string>, locale: Locale): Guide[] {
  return Object.entries(files)
    .map(([path, raw]) => parseLongform(path.split("/").pop()!.replace(/\.md$/, ""), raw, locale))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export function getGuides(locale: Locale = "en"): Guide[] {
  if (!cache) {
    const en = load(enFiles, "en");
    const es = load(esFiles, "es");
    for (const g of es) {
      const twin = en.find((e) => e.slug === g.enSlug);
      if (twin) twin.esSlug = g.slug;
      else g.enSlug = null;
    }
    cache = { en, es };
  }
  return cache[locale];
}

export function guidePath(guide: Guide): string {
  return guide.locale === "es" ? `/es/${guide.slug}/` : `/${guide.slug}/`;
}
