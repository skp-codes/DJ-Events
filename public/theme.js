/* Appearance: a mode (Auto follows the phone, Light, Dark) and a colour.
   Loaded in <head> (not deferred) so the page never flashes the wrong colours. The choice is kept on
   this device and, once signed in, saved with the account (DB.settings.ui) so it follows you to other
   devices. The CSS in index.html has :root[data-theme] for light/dark and :root[data-accent] per colour. */
(function () {
  var KEY = "rey-events-ui", OLD_KEY = "rey-events-theme";
  var MODES = { auto: "Auto", light: "Light", dark: "Dark" };
  var ACCENTS = {
    purple: { label: "ReY purple", sw: "#5B3AA6" },
    emerald: { label: "Emerald", sw: "#13a37f" },
    ocean: { label: "Ocean blue", sw: "#0e8fd0" },
    saffron: { label: "Saffron", sw: "#e8710a" },
    rose: { label: "Rose", sw: "#d6335f" },
    graphite: { label: "Graphite", sw: "#5b6577" }
  };
  // Older versions had whole pastel themes; carry the choice over as light mode + the nearest colour.
  var LEGACY = { light: ["light", "purple"], dark: ["dark", "purple"], mint: ["light", "emerald"], lavender: ["light", "purple"],
    peach: ["light", "saffron"], sky: ["light", "ocean"], rose: ["light", "rose"], lemon: ["light", "saffron"] };

  function clean(ui) {
    ui = ui || {};
    return { mode: MODES[ui.mode] ? ui.mode : "auto", accent: ACCENTS[ui.accent] ? ui.accent : "purple" };
  }
  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (v) return clean(v);
      var old = LEGACY[localStorage.getItem(OLD_KEY) || ""];
      if (old) return clean({ mode: old[0], accent: old[1] });
    } catch (e) {}
    return clean({});
  }
  var current = read();
  var mq = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  function isDark() { return current.mode === "dark" || (current.mode === "auto" && mq && mq.matches); }

  function apply(ui) {
    current = clean(ui || current);
    var root = document.documentElement;
    root.setAttribute("data-theme", isDark() ? "dark" : "light");
    root.setAttribute("data-accent", current.accent);
    try { localStorage.setItem(KEY, JSON.stringify(current)); localStorage.removeItem(OLD_KEY); } catch (e) {}
    // Phone status-bar colour follows the top bar.
    setTimeout(function () {
      var m = document.querySelector('meta[name="theme-color"]');
      if (!m) { m = document.createElement("meta"); m.name = "theme-color"; document.head.appendChild(m); }
      var bar = getComputedStyle(root).getPropertyValue("--theme-bar").trim();
      if (bar) m.setAttribute("content", bar);
    }, 0);
    return { mode: current.mode, accent: current.accent };
  }
  function set(patch) {
    var next = { mode: current.mode, accent: current.accent };
    for (var k in patch) next[k] = patch[k];
    var ui = apply(next);
    try { window.dispatchEvent(new CustomEvent("themechange", { detail: ui })); } catch (e) {}
    return ui;
  }
  apply(current);
  if (mq) { var onChange = function () { if (current.mode === "auto") apply(); }; if (mq.addEventListener) mq.addEventListener("change", onChange); else if (mq.addListener) mq.addListener(onChange); }
  window.addEventListener("storage", function (e) { if (e.key === KEY) apply(read()); });

  window.AppTheme = {
    MODES: MODES, ACCENTS: ACCENTS,
    get: function () { return { mode: current.mode, accent: current.accent }; },
    apply: apply, set: set
  };
})();
