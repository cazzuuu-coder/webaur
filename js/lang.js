/* Language routing for every HTML page on webaur.com.
   Studio pages exist in Finnish (site root) and English (/en/), linked with
   hreflang. Concept demos have no translated counterpart, so they are not redirected.
   Loaded from <head> without defer so a redirect happens before the page is shown.
   A manual FI/EN choice is stored in localStorage under "webaur-lang".
   After that, this script never redirects again. Bots are never redirected. */
(function () {
  var KEY = "webaur-lang";

  function primary(tag) {
    return String(tag || "").toLowerCase().replace("_", "-").split("-")[0];
  }

  function isBot() {
    var ua = navigator.userAgent || "";
    return /bot|crawler|spider|crawling|slurp|facebookexternalhit|embedly|quora link preview|pinterestbot|slackbot|discordbot|whatsapp|telegram|applebot|bingpreview|semrush|ahrefs|petalbot|bytespider|gptbot|claudebot|amazonbot|duckduck|baiduspider|yandex|sogou|exabot|ia_archiver/i.test(ua);
  }

  document.addEventListener("click", function (ev) {
    var node = ev.target;
    if (!node || !node.closest) return;
    var link = node.closest(".lang-switch a[hreflang]");
    if (!link) return;
    var lang = primary(link.getAttribute("hreflang"));
    if (lang !== "fi" && lang !== "en") return;
    try { localStorage.setItem(KEY, lang); } catch (err) {}
  }, true);

  try {
    if (isBot()) return;

    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (err) { saved = null; }
    if (saved === "fi" || saved === "en") return;

    var list = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || ""];
    var wantsFi = false;
    for (var i = 0; i < list.length; i++) {
      if (primary(list[i]) === "fi") { wantsFi = true; break; }
    }
    var want = wantsFi ? "fi" : "en";
    if (primary(document.documentElement.getAttribute("lang")) === want) return;

    var alt = document.querySelector('link[rel="alternate"][hreflang="' + want + '"]');
    if (!alt) return;
    var href = alt.getAttribute("href");
    if (!href) return;

    var target = new URL(href, window.location.href);
    var dest = new URL(target.pathname, window.location.origin);
    if (window.location.search) dest.search = window.location.search;
    if (window.location.hash) dest.hash = window.location.hash;
    if (dest.pathname === window.location.pathname && dest.search === window.location.search) return;
    window.location.replace(dest.href);
  } catch (err) {}
})();
