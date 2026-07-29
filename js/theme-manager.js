/* =========================================================================
   theme-manager.js
   Administra 3 temas base (Glassmorphic, Claro, Oscuro) + paletas de acento
   independientes. Para AÑADIR UN TEMA NUEVO solo hace falta agregar un
   objeto a THEMES con las variables CSS que quiera sobreescribir — no hay
   que tocar HTML ni CSS. Lo mismo aplica a ACCENTS para nuevas paletas.
   ========================================================================= */

(function (window) {
  "use strict";

  const STORAGE_KEYS = {
    theme: "snotes-theme",
    accent: "snotes-accent",
  };

  /* Cada tema es un objeto plano de variables CSS. Se aplican como estilo
     inline en <html>, así que cualquier variable nueva que agregues aquí
     ya es soportada automáticamente por el resto de la app. */
  const THEMES = {
    glass: {
      label: "Glassmorphic",
      vars: {
        "--bg-gradient": "radial-gradient(circle at top left, #eef2ff 0%, #f7f9fb 40%, #fff1f2 100%)",
        "--color-surface": "255 255 255",
        "--surface-alpha-panel": "0.4",
        "--surface-alpha-header": "0.4",
        "--color-ink": "31 32 51",
        "--color-ink-soft": "91 93 116",
        "--glass-border": "255 255 255",
        "--glass-border-alpha": "0.5",
        "--glass-shadow": "0 20px 45px -20px rgba(76, 60, 140, 0.35)",
      },
    },
    light: {
      label: "Modo claro",
      vars: {
        "--bg-gradient": "linear-gradient(180deg, #fbfbfe 0%, #f4f5fa 100%)",
        "--color-surface": "255 255 255",
        "--surface-alpha-panel": "0.65",
        "--surface-alpha-header": "0.6",
        "--color-ink": "26 27 38",
        "--color-ink-soft": "100 101 122",
        "--glass-border": "255 255 255",
        "--glass-border-alpha": "0.7",
        "--glass-shadow": "0 16px 32px -18px rgba(30, 30, 45, 0.18)",
      },
    },
    dark: {
      label: "Modo oscuro",
      vars: {
        "--bg-gradient": "radial-gradient(circle at top left, #1b1730 0%, #14121f 45%, #170f1c 100%)",
        "--color-surface": "24 22 38",
        "--surface-alpha-panel": "0.45",
        "--surface-alpha-header": "0.5",
        "--color-ink": "237 237 248",
        "--color-ink-soft": "173 173 197",
        "--glass-border": "255 255 255",
        "--glass-border-alpha": "0.08",
        "--glass-shadow": "0 20px 45px -20px rgba(0, 0, 0, 0.6)",
      },
    },
  };

  /* Paletas de acento: independientes del tema, solo tocan primary/accent. */
  const ACCENTS = {
    violet: {
      label: "Violeta",
      swatch: "#6C5CE7",
      vars: {
        "--color-primary": "108 92 231",
        "--color-primary-dark": "75 63 191",
        "--color-accent": "255 139 106",
        "--blob-a": "#6C5CE7",
        "--blob-b": "#FF8B6A",
        "--blob-c": "#7EC8E3",
      },
    },
    ocean: {
      label: "Océano",
      swatch: "#2C86E8",
      vars: {
        "--color-primary": "44 134 232",
        "--color-primary-dark": "27 100 186",
        "--color-accent": "45 212 191",
        "--blob-a": "#2C86E8",
        "--blob-b": "#2DD4BF",
        "--blob-c": "#A78BFA",
      },
    },
    sunset: {
      label: "Atardecer",
      swatch: "#F2578B",
      vars: {
        "--color-primary": "242 87 139",
        "--color-primary-dark": "199 55 106",
        "--color-accent": "255 184 92",
        "--blob-a": "#F2578B",
        "--blob-b": "#FFB85C",
        "--blob-c": "#B191F2",
      },
    },
    forest: {
      label: "Bosque",
      swatch: "#2F9E63",
      vars: {
        "--color-primary": "47 158 99",
        "--color-primary-dark": "30 122 74",
        "--color-accent": "168 213 90",
        "--blob-a": "#2F9E63",
        "--blob-b": "#A8D55A",
        "--blob-c": "#5CC8C2",
      },
    },
  };

  function readStoredTheme() {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) || "glass";
    } catch (e) {
      return "glass";
    }
  }

  function readStoredAccent() {
    try {
      return localStorage.getItem(STORAGE_KEYS.accent) || "violet";
    } catch (e) {
      return "violet";
    }
  }

  function applyVars(vars) {
    const root = document.documentElement;
    Object.keys(vars).forEach((key) => root.style.setProperty(key, vars[key]));
  }

  function applyTheme(themeKey, { persist = true } = {}) {
    const theme = THEMES[themeKey] || THEMES.glass;
    const resolvedKey = THEMES[themeKey] ? themeKey : "glass";
    document.documentElement.setAttribute("data-theme", resolvedKey);
    applyVars(theme.vars);
    if (persist) {
      try { localStorage.setItem(STORAGE_KEYS.theme, resolvedKey); } catch (e) {}
      if (window.SocialNotesDB && window.SocialNotesDB.setSetting) {
        window.SocialNotesDB.setSetting("theme", resolvedKey).catch(() => {});
      }
    }
    document.dispatchEvent(new CustomEvent("snotes:theme-changed", { detail: { theme: resolvedKey } }));
  }

  function applyAccent(accentKey, { persist = true } = {}) {
    const accent = ACCENTS[accentKey] || ACCENTS.violet;
    const resolvedKey = ACCENTS[accentKey] ? accentKey : "violet";
    document.documentElement.setAttribute("data-accent", resolvedKey);
    applyVars(accent.vars);
    if (persist) {
      try { localStorage.setItem(STORAGE_KEYS.accent, resolvedKey); } catch (e) {}
      if (window.SocialNotesDB && window.SocialNotesDB.setSetting) {
        window.SocialNotesDB.setSetting("accent", resolvedKey).catch(() => {});
      }
    }
    document.dispatchEvent(new CustomEvent("snotes:accent-changed", { detail: { accent: resolvedKey } }));
  }

  function init() {
    applyTheme(readStoredTheme(), { persist: false });
    applyAccent(readStoredAccent(), { persist: false });
  }

  // Aplica de inmediato (antes de DOMContentLoaded) para evitar parpadeo.
  init();

  window.ThemeManager = {
    THEMES,
    ACCENTS,
    applyTheme,
    applyAccent,
    getTheme: () => document.documentElement.getAttribute("data-theme") || "glass",
    getAccent: () => document.documentElement.getAttribute("data-accent") || "violet",
  };
})(window);
