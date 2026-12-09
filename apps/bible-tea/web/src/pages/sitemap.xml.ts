import type { APIRoute } from "astro";
import { getCatalog, getPlaylists, getSeasons, getCharacters, getPrayers } from "../lib/stories";
import { getVerseTopics } from "../lib/verse-topics";
import { getGuides } from "../lib/guides";

const SITE = "https://bibletea.app";
const NO_LOCALE_PAGES = new Set([
  "/privacy",
  "/terms",
  "/feed.xml",
  "/bible-verse-widget-for-website",
  "/random-bible-verse",
  ...getGuides("en").map((g) => `/${g.slug}`),
  ...getGuides("es").map((g) => `/es/${g.slug}`),
]);
const NO_TRAILING_SLASH = new Set(["/feed.xml"]);

/** Pages where the Spanish slug differs from the English one. */
const ES_SLUG_OVERRIDES: Record<string, string> = {
  "/verse-of-the-day": "/versiculo-del-dia",
  "/kjv-verse-of-the-day": "/versiculo-del-dia-kjv",
  "/bible-app": "/app-biblia",
  "/bible-stories-for-sleep": "/historias-biblicas-para-dormir",
  "/bible-bff-alternative": "/alternativa-bible-bff",
  "/bible-stories-for-adults": "/historias-biblicas-para-adultos",
  "/bible-for-beginners": "/biblia-para-principiantes",
  "/haven-bible-chat-alternative": "/alternativa-haven-bible-chat",
  "/bible-widgets-alternative": "/alternativa-bible-widgets",
  "/prayer-for-today": "/oracion-de-hoy",
  "/verses": "/versiculos",
  ...Object.fromEntries(getVerseTopics().map((t) => [`/verses/${t.slug}`, `/versiculos/${t.esSlug}`])),
};

interface SitemapEntry {
  path: string;
  lastmod: string;
  changefreq?: string;
  priority?: number;
}

function url(loc: string, lastmod: string, changefreq?: string, priority?: number): string {
  let s = `<url>\n<loc>${loc}</loc>\n<lastmod>${lastmod}</lastmod>`;
  if (changefreq) s += `\n<changefreq>${changefreq}</changefreq>`;
  if (priority != null) s += `\n<priority>${priority}</priority>`;
  s += "\n</url>";
  return s;
}

export const GET: APIRoute = async () => {
  const catalog = getCatalog();
  const [playlists, seasons, characters, prayers] = await Promise.all([
    getPlaylists(catalog),
    getSeasons(),
    getCharacters(),
    getPrayers(),
  ]);

  const today = new Date().toISOString();

  const entries: SitemapEntry[] = [
    { path: "/", lastmod: today, changefreq: "daily", priority: 1 },
    { path: "/stories", lastmod: today, changefreq: "weekly", priority: 0.9 },
    { path: "/playlists", lastmod: today, changefreq: "weekly", priority: 0.9 },
    { path: "/characters", lastmod: today, changefreq: "weekly", priority: 0.8 },
    { path: "/prayers", lastmod: today, changefreq: "weekly", priority: 0.8 },
    { path: "/books", lastmod: today, changefreq: "weekly", priority: 0.8 },
    { path: "/verse-of-the-day", lastmod: today, changefreq: "daily", priority: 0.9 },
    { path: "/kjv-verse-of-the-day", lastmod: today, changefreq: "daily", priority: 0.85 },
    { path: "/bible-app", lastmod: today, changefreq: "weekly", priority: 0.95 },
    { path: "/bible-stories-for-sleep", lastmod: today, changefreq: "weekly", priority: 0.85 },
    { path: "/bible-bff-alternative", lastmod: today, changefreq: "weekly", priority: 0.9 },
    { path: "/bible-stories-for-adults", lastmod: today, changefreq: "weekly", priority: 0.9 },
    { path: "/bible-for-beginners", lastmod: today, changefreq: "weekly", priority: 0.9 },
    { path: "/haven-bible-chat-alternative", lastmod: today, changefreq: "weekly", priority: 0.85 },
    { path: "/scroll-the-bible", lastmod: today, changefreq: "weekly", priority: 0.9 },
    { path: "/prayer-for-today", lastmod: today, changefreq: "daily", priority: 0.9 },
    { path: "/verses", lastmod: today, changefreq: "weekly", priority: 0.85 },
    { path: "/widget", lastmod: today, changefreq: "weekly", priority: 0.95 },
    { path: "/bible-widgets-alternative", lastmod: today, changefreq: "weekly", priority: 0.85 },
    { path: "/random-bible-verse", lastmod: "2026-12-10T00:00:00.000Z", changefreq: "weekly", priority: 0.9 },
    { path: "/bible-verse-widget-for-website", lastmod: "2026-12-10T00:00:00.000Z", changefreq: "monthly", priority: 0.7 },
    { path: "/feed.xml", lastmod: today, changefreq: "daily", priority: 0.4 },
    { path: "/privacy", lastmod: "2026-03-26T00:00:00.000Z", changefreq: "yearly", priority: 0.3 },
    { path: "/terms", lastmod: "2026-04-13T00:00:00.000Z", changefreq: "yearly", priority: 0.3 },
  ];

  for (const guide of [...getGuides("en"), ...getGuides("es")]) {
    const path = guide.locale === "es" ? `/es/${guide.slug}` : `/${guide.slug}`;
    entries.push({ path, lastmod: new Date(guide.updated).toISOString(), changefreq: "weekly", priority: 0.9 });
  }
  for (const story of catalog) {
    entries.push({ path: `/stories/${story.id}`, lastmod: today, changefreq: "monthly", priority: 0.7 });
  }
  for (const pl of playlists) {
    entries.push({ path: `/playlists/${pl.id}`, lastmod: today, changefreq: "monthly", priority: 0.6 });
  }
  for (const ch of characters) {
    entries.push({ path: `/characters/${ch.id}`, lastmod: today, changefreq: "monthly", priority: 0.6 });
  }
  for (const season of seasons) {
    entries.push({ path: `/books/${season.slug}`, lastmod: today, changefreq: "monthly", priority: 0.6 });
  }
  for (const prayer of prayers) {
    entries.push({ path: `/prayers/${prayer.slug}`, lastmod: today, changefreq: "monthly", priority: 0.6 });
  }
  for (const topic of getVerseTopics()) {
    entries.push({ path: `/verses/${topic.slug}`, lastmod: today, changefreq: "weekly", priority: 0.8 });
  }

  const urls: string[] = [];
  const slash = (p: string) => {
    if (NO_TRAILING_SLASH.has(p) || p.includes(".")) return p;
    return p.endsWith("/") ? p : `${p}/`;
  };
  for (const e of entries) {
    const hasLocales = !NO_LOCALE_PAGES.has(e.path);
    urls.push(url(`${SITE}${slash(e.path)}`, e.lastmod, e.changefreq, e.priority));
    if (hasLocales) {
      const esSlug = ES_SLUG_OVERRIDES[e.path] || e.path;
      const esPath = e.path === "/" ? "/es/" : `/es${slash(esSlug)}`;
      urls.push(url(`${SITE}${esPath}`, e.lastmod, e.changefreq, e.priority));
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml" },
  });
};
