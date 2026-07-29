/* =========================================================================
   fonts.js
   Listado de fuentes disponibles en el selector del editor. Para añadir una
   fuente nueva basta con agregar un objeto aquí: { id, label, family,
   googleFont, category }. Si "googleFont" existe, editor.js inyecta el
   <link> de Google Fonts la primera vez que se usa (carga bajo demanda).
   ========================================================================= */

window.FONTS = [
  {
    id: "system",
    label: "Predeterminada",
    family: '"Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif',
    googleFont: null,
    category: "Sans",
  },
  {
    id: "jakarta",
    label: "Plus Jakarta Sans",
    family: '"Plus Jakarta Sans", sans-serif',
    googleFont: "Plus+Jakarta+Sans:wght@400;600;700",
    category: "Sans",
  },
  {
    id: "fraunces",
    label: "Fraunces",
    family: '"Fraunces", ui-serif, Georgia, serif',
    googleFont: "Fraunces:opsz,wght@9..144,400;9..144,600",
    category: "Serif",
  },
  {
    id: "playfair",
    label: "Playfair Display",
    family: '"Playfair Display", ui-serif, Georgia, serif',
    googleFont: "Playfair+Display:wght@400;700",
    category: "Serif",
  },
  {
    id: "poppins",
    label: "Poppins",
    family: '"Poppins", sans-serif',
    googleFont: "Poppins:wght@400;600",
    category: "Sans",
  },
  {
    id: "caveat",
    label: "Caveat (manuscrita)",
    family: '"Caveat", cursive',
    googleFont: "Caveat:wght@500;700",
    category: "Manuscrita",
  },
  {
    id: "jetbrains",
    label: "JetBrains Mono",
    family: '"JetBrains Mono", ui-monospace, monospace',
    googleFont: "JetBrains+Mono:wght@400;600",
    category: "Monoespaciada",
  },
];
