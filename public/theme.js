/* Appearance: a mode (Auto follows the phone, Light, Dark) and a colour (six presets, or any colour you pick).
   Loaded in <head> (not deferred) so the page never flashes the wrong colours. The choice is kept on
   this device and, once signed in, saved with the account (DB.settings.ui) so it follows you to other
   devices. The CSS in index.html has :root[data-theme] for light/dark and :root[data-accent] per colour. */
(function () {
  var KEY = "rey-events-ui", OLD_KEY = "rey-events-theme";
  var MODES = { auto: "Auto", light: "Light", dark: "Dark" };
  var ACCENTS = {
    purple: { label: "Classic purple", sw: "#5B3AA6" },
    emerald: { label: "Emerald", sw: "#13a37f" },
    ocean: { label: "Ocean blue", sw: "#0e8fd0" },
    saffron: { label: "Saffron", sw: "#e8710a" },
    rose: { label: "Rose", sw: "#d6335f" },
    graphite: { label: "Graphite", sw: "#5b6577" },
    custom: { label: "Custom", sw: null }
  };
  var HEX = /^#[0-9a-f]{6}$/i;
  // Older versions had whole pastel themes; carry the choice over as light mode + the nearest colour.
  var LEGACY = { light: ["light", "purple"], dark: ["dark", "purple"], mint: ["light", "emerald"], lavender: ["light", "purple"],
    peach: ["light", "saffron"], sky: ["light", "ocean"], rose: ["light", "rose"], lemon: ["light", "saffron"] };

  function clean(ui) {
    ui = ui || {};
    return { mode: MODES[ui.mode] ? ui.mode : "auto", accent: ACCENTS[ui.accent] ? ui.accent : "purple",
      custom: HEX.test(ui.custom || "") ? ui.custom.toLowerCase() : ((current && current.custom) || "#5b3aa6") };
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
  var current = null;
  current = read();

  /* ---- a custom colour: work out shades that stay readable in light and dark mode ---- */
  function hex2rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function rgb2hex(c) { return "#" + c.map(function (v) { v = Math.round(Math.max(0, Math.min(255, v))); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
  function mix(a, b, t) { var x = hex2rgb(a), y = hex2rgb(b); return rgb2hex(x.map(function (v, i) { return v + (y[i] - v) * t; })); } // t = share of b
  function lum(h) { var c = hex2rgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  // darken (towards black) or lighten (towards white) until the colour reads well against bg
  function fit(c, bg, ratio, towards) { var out = c; for (var t = 0; t <= 1 && contrast(out, bg) < ratio; t += 0.04) out = mix(c, towards, t); return out; }
  var CUSTOM_VARS = ["--primary", "--primary-soft", "--primary-ink", "--theme-bar"];
  function customVars(base, dark) {
    var v = {};
    if (dark) {
      var card = "#1b1e24";
      v["--primary"] = fit(base, card, 4.5, "#ffffff");                  // buttons, links, chips on dark cards
      v["--primary-soft"] = mix(base, card, 0.8);
      v["--primary-ink"] = contrast(v["--primary"], "#ffffff") >= 4.5 ? "#ffffff" : "#111318";
    } else {
      v["--primary"] = fit(base, "#ffffff", 4.5, "#000000");             // text and links on white
      v["--primary-soft"] = mix(base, "#ffffff", 0.86);
      v["--primary-ink"] = "#ffffff";
      v["--theme-bar"] = "#ffffff";
    }
    return v;
  }
  var mq = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  function isDark() { return current.mode === "dark" || (current.mode === "auto" && mq && mq.matches); }

  function apply(ui, opts) {
    current = clean(ui || current);
    var root = document.documentElement, dark = isDark();
    root.setAttribute("data-theme", dark ? "dark" : "light");
    root.setAttribute("data-accent", current.accent);
    CUSTOM_VARS.forEach(function (k) { root.style.removeProperty(k); });
    if (current.accent === "custom") { var v = customVars(current.custom, dark); for (var k in v) root.style.setProperty(k, v[k]); }
    if (!opts || opts.save !== false) { try { localStorage.setItem(KEY, JSON.stringify(current)); localStorage.removeItem(OLD_KEY); } catch (e) {} }
    // Phone status-bar colour follows the top bar.
    setTimeout(function () {
      var m = document.querySelector('meta[name="theme-color"]');
      if (!m) { m = document.createElement("meta"); m.name = "theme-color"; document.head.appendChild(m); }
      var bar = getComputedStyle(root).getPropertyValue("--theme-bar").trim();
      if (bar) m.setAttribute("content", bar);
    }, 0);
    return { mode: current.mode, accent: current.accent, custom: current.custom };
  }
  function set(patch) {
    var next = { mode: current.mode, accent: current.accent, custom: current.custom };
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
    get: function () { return { mode: current.mode, accent: current.accent, custom: current.custom }; },
    apply: apply, set: set,
    preview: function (hex) { apply({ mode: current.mode, accent: "custom", custom: hex }, { save: false }); }
  };
})();
