/* =========================================================================
   settings.js — pages/settings.html
   ========================================================================= */

(function () {
  "use strict";

  const AUTOSAVE_KEY = "snotes-autosave-interval";

  /* ------------------------------ Temas -------------------------------- */
  function paintThemeButtons() {
    const current = window.ThemeManager.getTheme();
    document.querySelectorAll("[data-theme-option]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.themeOption === current));
    });
  }

  function paintAccentButtons() {
    const current = window.ThemeManager.getAccent();
    document.querySelectorAll("[data-accent-option]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.accentOption === current));
    });
  }

  document.querySelectorAll("[data-theme-option]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.ThemeManager.applyTheme(btn.dataset.themeOption);
      paintThemeButtons();
    });
  });

  document.querySelectorAll("[data-accent-option]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.ThemeManager.applyAccent(btn.dataset.accentOption);
      paintAccentButtons();
    });
  });

  paintThemeButtons();
  paintAccentButtons();

  /* --------------------------- Autoguardado ----------------------------- */
  const autosaveRadios = document.querySelectorAll('input[name="autosave-interval"]');

  function loadAutosavePref() {
    window.SocialNotesDB.getSetting(AUTOSAVE_KEY, null).then((dbValue) => {
      let value = dbValue;
      if (value === null) {
        try {
          value = localStorage.getItem(AUTOSAVE_KEY) || "5000";
        } catch (e) {
          value = "5000";
        }
      }
      autosaveRadios.forEach((r) => (r.checked = r.value === String(value)));
    });
  }

  autosaveRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      try { localStorage.setItem(AUTOSAVE_KEY, radio.value); } catch (e) {}
      window.SocialNotesDB.setSetting(AUTOSAVE_KEY, radio.value).then(() => {
        window.showToast("Preferencia de autoguardado actualizada");
      });
    });
  });

  loadAutosavePref();

  /* ------------------------------ Backups ------------------------------- */
  const exportBtn = document.getElementById("export-backup-btn");
  const importInput = document.getElementById("import-backup-input");

  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      window.SocialNotesDB.exportAll().then((backup) => {
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        const stamp = new Date().toISOString().slice(0, 10);
        a.href = url;
        a.download = `social-notes-backup-${stamp}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        window.showToast("Backup exportado");
      });
    });
  }

  if (importInput) {
    importInput.addEventListener("change", () => {
      const file = importInput.files && importInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const backup = JSON.parse(reader.result);
          window.SocialNotesDB.importAll(backup).then(() => {
            window.showToast("Backup restaurado correctamente");
            loadAutosavePref();
          });
        } catch (e) {
          window.showToast("El archivo no es un backup válido");
        }
      };
      reader.readAsText(file);
      importInput.value = "";
    });
  }
})();
