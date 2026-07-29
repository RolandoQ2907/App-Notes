/* =========================================================================
   trash.js — pages/trash.html
   ========================================================================= */

(function () {
  "use strict";

  const ICONS = {
    restore: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M4 9a8 8 0 1 1 1.5 6.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 4v5h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-9 0 1 12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2l1-12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    empty: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-9 0 1 12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2l1-12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  const grid = document.getElementById("trash-grid");
  const emptyTrashBtn = document.getElementById("empty-trash-btn");

  function restore(record) {
    window.SocialNotesDB.moveRecord("trash", "notes", record.id, { deletedAt: null }).then(() => {
      window.showToast("Nota restaurada");
      load();
    });
  }

  function deleteForever(record) {
    window.SocialNotesDB.delete("trash", record.id).then(() => {
      window.showToast("Nota eliminada definitivamente");
      load();
    });
  }

  function load() {
    window.SocialNotesDB.getAll("trash").then((items) => {
      window.NotesList.renderNoteGrid(grid, items, {
        dateField: "deletedAt",
        emptyState: {
          icon: ICONS.empty,
          title: "La papelera está vacía",
          message: "Las notas que elimines desde el dashboard o los borradores aparecen acá antes de borrarse para siempre.",
        },
        actions: [
          { label: "Restaurar", icon: ICONS.restore, onClick: restore },
          { label: "Eliminar definitivamente", icon: ICONS.trash, onClick: deleteForever },
        ],
      });

      if (emptyTrashBtn) emptyTrashBtn.disabled = items.length === 0;
    });
  }

  if (emptyTrashBtn) {
    emptyTrashBtn.addEventListener("click", () => {
      if (!confirm("¿Vaciar la papelera? Esta acción no se puede deshacer.")) return;
      window.SocialNotesDB.clear("trash").then(() => {
        window.showToast("Papelera vacía");
        load();
      });
    });
  }

  if (grid) load();
})();
