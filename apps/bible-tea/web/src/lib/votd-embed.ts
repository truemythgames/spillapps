import { DAILY_VERSES, type Locale } from "./daily-verses";

/**
 * Embeddable verse-of-the-day for other websites (/embed/votd.js, /embed/votd-es.js).
 *
 * The snippet sites paste contains a plain <a> to /verse-of-the-day/, so the
 * backlink lives in the host page's HTML even if the script never runs. The
 * script ships the whole verse list and picks the day from the visitor's clock
 * with the same formula as getVerseOfTheDay, so it is right at local midnight
 * and never depends on our redeploy.
 */

export const EMBED_SITE = "https://bibletea.app";

export function votdPagePath(locale: Locale): string {
  return locale === "es" ? "/es/versiculo-del-dia/" : "/verse-of-the-day/";
}

export function embedScriptPath(locale: Locale): string {
  return locale === "es" ? "/embed/votd-es.js" : "/embed/votd.js";
}

export function embedSnippet(locale: Locale, theme: "light" | "dark" = "light"): string {
  const label = locale === "es" ? "Versículo del día" : "Bible Verse of the Day";
  const by = locale === "es" ? "por" : "by";
  const themeAttr = theme === "dark" ? ' data-theme="dark"' : "";
  return [
    `<div class="bibletea-votd"${themeAttr}>`,
    `  <a href="${EMBED_SITE}${votdPagePath(locale)}">${label}</a> ${by} <a href="${EMBED_SITE}/">Bible Tea</a>`,
    `</div>`,
    `<script src="${EMBED_SITE}${embedScriptPath(locale)}" async></script>`,
  ].join("\n");
}

export function buildEmbedScript(locale: Locale): string {
  const verses = DAILY_VERSES.map((v) => [v[locale].text, v[locale].ref]);
  const heading = locale === "es" ? "Versículo del día" : "Verse of the Day";
  const page = `${EMBED_SITE}${votdPagePath(locale)}`;
  return `/* Bible Tea verse of the day embed: ${EMBED_SITE}/bible-verse-widget-for-website/ */
(function () {
  var V = ${JSON.stringify(verses)};
  var d = new Date();
  var day = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
  var v = V[(day - 1 + 365) % V.length];
  var css = ".bibletea-votd{font-family:Georgia,'Times New Roman',serif;max-width:560px;box-sizing:border-box;padding:20px 22px;border-radius:14px;border:1px solid #e6e0f5;border-left:4px solid #8b6cf0;background:#fff;color:#1f1b2e;line-height:1.5}" +
    ".bibletea-votd[data-theme=dark]{background:#17142a;color:#f3f0ff;border-color:#2e2850;border-left-color:#c8a2ff}" +
    ".bibletea-votd .btv-h{font:700 11px/1.2 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;letter-spacing:1.2px;text-transform:uppercase;color:#8b6cf0;margin:0 0 10px}" +
    ".bibletea-votd[data-theme=dark] .btv-h{color:#c8a2ff}" +
    ".bibletea-votd .btv-t{font-size:19px;margin:0 0 10px}" +
    ".bibletea-votd .btv-r{font:600 14px/1.3 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;margin:0 0 12px}" +
    ".bibletea-votd .btv-r a{color:inherit;text-decoration:none}" +
    ".bibletea-votd .btv-by{font:12px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;opacity:.75}" +
    ".bibletea-votd .btv-by a{color:inherit}";
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function render(el) {
    if (el.getAttribute("data-btv")) return;
    el.setAttribute("data-btv", "1");
    var credit = el.innerHTML.trim() || '<a href="${page}">${heading}</a> · <a href="${EMBED_SITE}/">Bible Tea</a>';
    el.innerHTML = '<p class="btv-h">${heading}</p>' +
      '<p class="btv-t">\\u201c' + esc(v[0]) + '\\u201d</p>' +
      '<p class="btv-r"><a href="${page}">' + esc(v[1]) + '</a></p>' +
      '<div class="btv-by">' + credit + '</div>';
  }
  function init() {
    if (!document.getElementById("bibletea-votd-css")) {
      var s = document.createElement("style");
      s.id = "bibletea-votd-css";
      s.textContent = css;
      document.head.appendChild(s);
    }
    var els = document.querySelectorAll(".bibletea-votd");
    for (var i = 0; i < els.length; i++) render(els[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
`;
}
