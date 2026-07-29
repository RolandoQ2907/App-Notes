/* =========================================================================
   drafts.js — pages/drafts.html
   ========================================================================= */

(function () {
  "use strict";

  const ICONS = {
    edit: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M4 17.5 15.5 6l2.5 2.5L6.5 20H4v-2.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-9 0 1 12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2l1-12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    empty: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none"><path d="M12 3v13m0 0-4-4m4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  };

  const grid = document.getElementById("drafts-grid");

  function discard(record) {
    window.SocialNotesDB.moveRecord("drafts", "trash", record.id, { deletedAt: new Date().toISOString() }).then(() => {
      window.showToast("Borrador movido a la papelera");
      load();
    });
  }

  function load() {
    window.SocialNotesDB.getAll("drafts").then((drafts) => {
      window.NotesList.renderNoteGrid(grid, drafts, {
        emptyState: {
          icon: ICONS.empty,
          title: "No hay borradores pendientes",
          message: "Los avances que autoguardás desde el editor van a aparecer acá.",
        },
        actions: [
          { label: "Continuar editando", icon: ICONS.edit, onClick: (r) => (window.location.href = `editor.html?id=${encodeURIComponent(r.id)}`) },
          { label: "Eliminar borrador", icon: ICONS.trash, onClick: discard },
        ],
        onCardClick: (record) => {
          window.location.href = `editor.html?id=${encodeURIComponent(record.id)}`;
        },
      });
    });
  }

  if (grid) load();
})();
