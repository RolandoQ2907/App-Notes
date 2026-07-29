/* =========================================================================
   app.js — Dashboard principal (index.html)
   ========================================================================= */

(function () {
  "use strict";

  const ICONS = {
    pin: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M12 2v6.5M8 9l-2 3h12l-2-3M9 12v6l3 3 3-3v-6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-9 0 1 12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2l1-12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    empty: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none"><path d="M7 3h7l4 4v14H7V3Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 12h6M9 15.5h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  };

  const grid = document.getElementById("notes-grid");
  const greetingEl = document.getElementById("dashboard-greeting");

  function greet() {
    const hour = new Date().getHours();
    if (hour < 12) return "Buen día ☀️";
    if (hour < 19) return "Buenas tardes";
    return "Buenas noches";
  }

  function togglePin(record) {
    window.SocialNotesDB.put("notes", { ...record, pinned: !record.pinned }).then(load);
  }

  function sendToTrash(record) {
    window.SocialNotesDB.moveRecord("notes", "trash", record.id, { deletedAt: new Date().toISOString() }).then(() => {
      window.showToast("Nota movida a la papelera");
      load();
    });
  }

  function load() {
    window.SocialNotesDB.getAll("notes").then((notes) => {
      window.NotesList.renderNoteGrid(grid, notes, {
        emptyState: {
          icon: ICONS.empty,
          title: "Todavía no tenés notas",
          message: "Tocá el botón + de la barra inferior para crear tu primera nota.",
        },
        actions: [
          { label: "Fijar / desfijar", icon: ICONS.pin, onClick: togglePin },
          { label: "Enviar a la papelera", icon: ICONS.trash, onClick: sendToTrash },
        ],
        onCardClick: (record) => {
          window.location.href = `pages/editor.html?id=${encodeURIComponent(record.id)}`;
        },
      });
    });
  }

  if (greetingEl) greetingEl.textContent = greet();
  if (grid) load();
})();
