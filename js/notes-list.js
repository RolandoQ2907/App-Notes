/* =========================================================================
   notes-list.js
   Renderiza una cuadrícula de tarjetas de nota. Lo comparten index (app.js),
   drafts.html (drafts.js) y trash.html (trash.js) para no duplicar el
   marcado de la tarjeta en cada página.
   ========================================================================= */

(function (window) {
  "use strict";

  function stripHtml(html) {
    const div = document.createElement("div");
    div.innerHTML = html || "";
    return (div.textContent || div.innerText || "").trim();
  }

  function truncate(text, max) {
    if (text.length <= max) return text || "Sin contenido todavía…";
    return text.slice(0, max).trim() + "…";
  }

  function relativeDate(iso) {
    if (!iso) return "";
    const diffMs = Date.now() - new Date(iso).getTime();
    const minutes = Math.round(diffMs / 60000);
    if (minutes < 1) return "Ahora mismo";
    if (minutes < 60) return `Hace ${minutes} min`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `Hace ${hours} h`;
    const days = Math.round(hours / 24);
    if (days < 7) return `Hace ${days} d`;
    return new Date(iso).toLocaleDateString("es-AR", { day: "numeric", month: "short" });
  }

  function coverStyle(record) {
    if (record.cover) {
      return `background-image:url('${record.cover}');background-size:cover;background-position:center;`;
    }
    const template = window.getTemplateById ? window.getTemplateById(record.templateId) : null;
    return `background:${window.templateGradientCSS ? window.templateGradientCSS(template) : "linear-gradient(135deg,#6C5CE7,#FF8B6A)"};`;
  }

  function coverIcon(record) {
    if (record.cover) return "";
    const template = window.getTemplateById ? window.getTemplateById(record.templateId) : null;
    if (!template) return "";
    return `<span class="absolute bottom-2 right-2 w-6 h-6 rounded-full bg-white/25 backdrop-blur-sm flex items-center justify-center text-white">${template.icon}</span>`;
  }

  /**
   * @param {HTMLElement} container
   * @param {Array} records
   * @param {Object} opts
   *   opts.emptyState: { title, message, icon }
   *   opts.actions: [{ label, icon, variant, onClick(record) }]
   *   opts.onCardClick: function(record)
   *   opts.dateField: 'updatedAt' | 'deletedAt' (por defecto 'updatedAt')
   */
  function renderNoteGrid(container, records, opts) {
    opts = opts || {};
    container.innerHTML = "";

    if (!records || records.length === 0) {
      const empty = opts.emptyState || {};
      container.innerHTML = `
        <div class="empty-state glass-card col-span-full">
          <div class="w-14 h-14 rounded-2xl flex items-center justify-center" style="background:rgb(var(--color-primary)/0.12); color:rgb(var(--color-primary))">
            ${empty.icon || ""}
          </div>
          <h3 class="font-display text-lg text-[rgb(var(--color-ink))]">${empty.title || "Nada por aquí todavía"}</h3>
          <p class="text-sm max-w-xs">${empty.message || ""}</p>
        </div>`;
      return;
    }

    const dateField = opts.dateField || "updatedAt";
    const grid = document.createElement("div");
    grid.className = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5";

    records
      .slice()
      .sort((a, b) => (b.pinned === a.pinned ? 0 : b.pinned ? 1 : -1) || new Date(b[dateField] || 0) - new Date(a[dateField] || 0))
      .forEach((record) => {
        const card = document.createElement("article");
        card.className = "glass-card overflow-hidden flex flex-col cursor-pointer group";
        card.tabIndex = 0;
        card.setAttribute("role", "button");

        const snippet = truncate(stripHtml(record.content), 96);

        card.innerHTML = `
          <div class="relative h-32 w-full" style="${coverStyle(record)}">
            ${record.pinned ? '<span class="chip absolute top-2 left-2 bg-white/70">📌 Fijada</span>' : ""}
            ${coverIcon(record)}
          </div>
          <div class="p-4 flex flex-col gap-1.5 flex-1">
            <h3 class="font-display text-base leading-snug line-clamp-2">${record.title || "Sin título"}</h3>
            <p class="text-xs text-[rgb(var(--color-ink-soft))] line-clamp-2">${snippet}</p>
            <div class="mt-auto pt-2 flex items-center justify-between">
              <span class="text-[0.7rem] font-mono-ui text-[rgb(var(--color-ink-soft))]">${relativeDate(record[dateField])}</span>
              <div class="flex items-center gap-1 actions-row"></div>
            </div>
          </div>`;

        const actionsRow = card.querySelector(".actions-row");
        (opts.actions || []).forEach((action) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className =
            "w-7 h-7 rounded-full flex items-center justify-center text-[rgb(var(--color-ink-soft))] hover:bg-[rgb(var(--color-primary)/0.12)] hover:text-[rgb(var(--color-primary))] transition-colors";
          btn.setAttribute("aria-label", action.label);
          btn.title = action.label;
          btn.innerHTML = action.icon;
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            action.onClick(record);
          });
          actionsRow.appendChild(btn);
        });

        if (opts.onCardClick) {
          card.addEventListener("click", () => opts.onCardClick(record));
          card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              opts.onCardClick(record);
            }
          });
        }

        grid.appendChild(card);
      });

    container.appendChild(grid);
  }

  window.NotesList = { renderNoteGrid, stripHtml, truncate, relativeDate };
})(window);
