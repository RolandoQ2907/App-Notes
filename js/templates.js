/* =========================================================================
   templates.js — pages/templates.html
   ========================================================================= */

(function () {
  "use strict";

  const grid = document.getElementById("templates-grid");
  if (!grid) return;

  grid.innerHTML = window.TEMPLATES.map(
    (t) => `
    <a href="editor.html?template=${encodeURIComponent(t.id)}" class="glass-card overflow-hidden flex flex-col group">
      <div class="relative h-36 flex items-center justify-center text-white" style="background:${window.templateGradientCSS(t)}">
        <span class="w-10 h-10">${t.icon}</span>
        <span class="chip absolute top-2 right-2 bg-white/70">${t.ratio}</span>
      </div>
      <div class="p-4 flex items-center justify-between">
        <p class="font-display text-base">${t.label}</p>
        <span class="text-xs font-semibold text-[rgb(var(--color-primary))] opacity-0 group-hover:opacity-100 transition-opacity">Usar →</span>
      </div>
    </a>`
  ).join("");
})();
