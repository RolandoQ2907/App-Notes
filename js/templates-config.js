/* =========================================================================
   templates-config.js
   Listado de plantillas de portada. Cada una define un degradado de
   respaldo (fallback) y un ícono SVG propio, que el editor aplica
   automáticamente cuando la nota no tiene una foto de portada subida por
   el usuario. Para añadir una plantilla nueva, agrega un objeto aquí.
   Los íconos son formas geométricas simples (no logos oficiales).
   ========================================================================= */

window.TEMPLATES = [
  {
    id: "tiktok",
    label: "TikTok",
    ratio: "9 / 16",
    gradient: ["#0F0F0F", "#25F4EE", "#FE2C55"],
    icon:
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 3v10.5a2.5 2.5 0 1 1-2-2.45V9.9A4.5 4.5 0 1 0 16 14.4V8.2a5.7 5.7 0 0 0 3 .86V7A4 4 0 0 1 15 3h-1Z" fill="currentColor"/></svg>',
  },
  {
    id: "youtube",
    label: "YouTube",
    ratio: "16 / 9",
    gradient: ["#FF3B30", "#FF7A59", "#141414"],
    icon:
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2.5" y="6" width="19" height="12" rx="4" stroke="currentColor" stroke-width="1.6"/><path d="M10.5 9.5v5l4.5-2.5-4.5-2.5Z" fill="currentColor"/></svg>',
  },
  {
    id: "pinterest",
    label: "Pinterest",
    ratio: "2 / 3",
    gradient: ["#CB1B2A", "#E64C63", "#FFE1E6"],
    icon:
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6"/><path d="M9.5 18c.7-2.2 1.6-5.4 2.1-7.3.5-2 3.6-1.9 3.6.3 0 1.7-1 3.5-2.5 3.5-.7 0-1.2-.4-1.3-1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  },
  {
    id: "twitter",
    label: "Twitter / X",
    ratio: "16 / 9",
    gradient: ["#0B0B0F", "#3A3A45", "#0B0B0F"],
    icon:
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 4.5 19 19M19 4.5 5 19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  },
  {
    id: "googledocs",
    label: "Google Docs",
    ratio: "3 / 4",
    gradient: ["#4285F4", "#8AB4F8", "#FFFFFF"],
    icon:
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="3" width="14" height="18" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M8 9h8M8 12.5h8M8 16h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  },
];

window.getTemplateById = function (id) {
  return window.TEMPLATES.find((t) => t.id === id) || null;
};

window.templateGradientCSS = function (template) {
  if (!template) return "linear-gradient(135deg, #6C5CE7, #FF8B6A)";
  return "linear-gradient(135deg, " + template.gradient.join(", ") + ")";
};
