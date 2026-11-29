/* Return link from a concept demo to the portfolio section that presents it.
   Language follows the same rule as js/lang.js: a saved webaur-lang choice,
   otherwise Finnish when navigator.languages contains fi, otherwise English. */
(function () {
  var KEY = "webaur-lang";
  var ANCHOR = {
    "kaari-bike-works": "kaari-title",
    "ankkuri-physio": "ankkuri-title",
    "barber-studio": "hale-title",
    "detailing": "alto-title",
    "maison-cafe": "maison-title",
    "kaamos-cabins": "kaamos-title",
    "maison-olivier": "olivier-title"
  };

  function primary(tag) {
    return String(tag || "").toLowerCase().replace("_", "-").split("-")[0];
  }

  function lang() {
    try {
      var saved = localStorage.getItem(KEY);
      if (saved === "fi" || saved === "en") return saved;
    } catch (err) {}
    var list = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || ""];
    for (var i = 0; i < list.length; i++) {
      if (primary(list[i]) === "fi") return "fi";
    }
    return "en";
  }

  var path = window.location.pathname;
  var demo = null;
  for (var name in ANCHOR) {
    if (Object.prototype.hasOwnProperty.call(ANCHOR, name) && path.indexOf("/demos/" + name + "/") !== -1) {
      demo = name;
    }
  }
  if (!demo) return;

  var fi = lang() === "fi";
  var link = document.createElement("a");
  link.className = "webaur-back";
  link.href = (fi ? "../../work.html#" : "../../en/work.html#") + ANCHOR[demo];
  link.lang = fi ? "fi" : "en";
  link.hreflang = fi ? "fi" : "en";
  link.setAttribute("aria-label", fi ? "Takaisin WEBAURin esimerkkeihin" : "Back to the WEBAUR examples");
  link.textContent = fi ? "WEBAUR ← Takaisin" : "WEBAUR ← Back";
  document.body.appendChild(link);
  document.body.classList.add("has-webaur-back");
})();
