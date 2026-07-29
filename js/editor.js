/* =========================================================================
   editor.js — pages/editor.html
   ========================================================================= */

(function () {
  "use strict";

  const $ = (sel) => document.querySelector(sel);

  const titleInput = $("#note-title");
  const titleError = $("#title-error");
  const contentEl = $("#note-content");
  const fontSelect = $("#font-family-select");
  const sizeSelect = $("#font-size-select");
  const colorInput = $("#text-color-input");
  const highlightInput = $("#highlight-color-input");
  const coverInput = $("#cover-input");
  const coverPreview = $("#cover-preview");
  const removeCoverBtn = $("#remove-cover-btn");
  const templateSelect = $("#template-select");
  const saveBtn = $("#save-btn");
  const autosaveIndicator = $("#autosave-indicator");
  const pinToggle = $("#pin-toggle");

  if (!contentEl) return; // no estamos en editor.html

  const params = new URLSearchParams(window.location.search);
  const idParam = params.get("id");
  const templateParam = params.get("template");

  let currentStore = "drafts"; // 'drafts' hasta la primera promoción a 'notes'
  let noteId = idParam || window.SocialNotesDB.genId();
  let autosaveTimer = null;
  let loadedFontLinks = new Set();

  /* --------------------------- Poblar selects --------------------------- */
  (window.FONTS || []).forEach((font) => {
    const opt = document.createElement("option");
    opt.value = font.id;
    opt.textContent = font.label;
    opt.style.fontFamily = font.family;
    fontSelect.appendChild(opt);
  });

  const NONE_TEMPLATE = "";
  templateSelect.innerHTML =
    '<option value="">Sin plantilla (usar foto)</option>' +
    (window.TEMPLATES || [])
      .map((t) => `<option value="${t.id}">${t.label} (${t.ratio})</option>`)
      .join("");

  const FONT_SIZES = [12, 14, 16, 18, 20, 24, 28, 32, 40];
  FONT_SIZES.forEach((px) => {
    const opt = document.createElement("option");
    opt.value = String(px);
    opt.textContent = px + "px";
    if (px === 16) opt.selected = true;
    sizeSelect.appendChild(opt);
  });

  /* ------------------------------- Estado -------------------------------- */
  let note = {
    id: noteId,
    title: "",
    content: "",
    cover: null,
    templateId: templateParam || null,
    fontId: "system",
    pinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  function applyCoverPreview() {
    if (note.cover) {
      coverPreview.style.backgroundImage = `url('${note.cover}')`;
      coverPreview.style.background = `center / cover no-repeat url('${note.cover}')`;
      coverPreview.innerHTML = "";
      removeCoverBtn.classList.remove("hidden");
    } else {
      const template = window.getTemplateById(note.templateId);
      coverPreview.style.background = window.templateGradientCSS(template);
      coverPreview.innerHTML = template
        ? `<span class="w-9 h-9 text-white/90">${template.icon}</span>`
        : '<span class="text-xs text-white/80">Elegí una plantilla o subí una foto</span>';
      removeCoverBtn.classList.add("hidden");
    }
  }

  function hydrateForm() {
    titleInput.value = note.title || "";
    contentEl.innerHTML = note.content || "";
    templateSelect.value = note.templateId || "";
    fontSelect.value = note.fontId || "system";
    pinToggle.checked = !!note.pinned;
    contentEl.style.fontFamily = getFontFamily(note.fontId);
    applyCoverPreview();
  }

  function getFontFamily(fontId) {
    const font = (window.FONTS || []).find((f) => f.id === fontId);
    return font ? font.family : (window.FONTS[0] || {}).family;
  }

  function loadExisting() {
    if (!idParam) {
      hydrateForm();
      return;
    }
    window.SocialNotesDB.get("drafts", idParam).then((draft) => {
      if (draft) {
        currentStore = "drafts";
        note = draft;
        hydrateForm();
        return;
      }
      window.SocialNotesDB.get("notes", idParam).then((saved) => {
        if (saved) {
          currentStore = "notes";
          note = saved;
        }
        hydrateForm();
      });
    });
  }

  loadExisting();

  /* ------------------------------ Toolbar -------------------------------- */
  document.querySelectorAll("[data-cmd]").forEach((btn) => {
    btn.addEventListener("click", () => {
      contentEl.focus();
      document.execCommand(btn.dataset.cmd, false, null);
      scheduleAutosave();
    });
  });

  document.querySelectorAll("[data-align]").forEach((btn) => {
    btn.addEventListener("click", () => {
      contentEl.focus();
      document.execCommand(btn.dataset.align, false, null);
      scheduleAutosave();
    });
  });

  fontSelect.addEventListener("change", () => {
    const font = (window.FONTS || []).find((f) => f.id === fontSelect.value);
    if (!font) return;
    note.fontId = font.id;
    contentEl.style.fontFamily = font.family;

    if (font.googleFont && !loadedFontLinks.has(font.id)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `https://fonts.googleapis.com/css2?family=${font.googleFont}&display=swap`;
      link.dataset.fontId = font.id;
      document.head.appendChild(link);
      loadedFontLinks.add(font.id);
    }
    contentEl.focus();
    document.execCommand("fontName", false, font.family);
    scheduleAutosave();
  });

  /* Truco clásico para tamaños de fuente en px: execCommand solo admite
     1-7, así que aplicamos ese comando y luego reemplazamos los <font
     size="7"> resultantes por <span style="font-size:Npx">. */
  sizeSelect.addEventListener("change", () => {
    contentEl.focus();
    document.execCommand("fontSize", false, "7");
    contentEl.querySelectorAll('font[size="7"]').forEach((el) => {
      el.removeAttribute("size");
      el.style.fontSize = sizeSelect.value + "px";
    });
    scheduleAutosave();
  });

  colorInput.addEventListener("input", () => {
    contentEl.focus();
    document.execCommand("foreColor", false, colorInput.value);
    scheduleAutosave();
  });

  highlightInput.addEventListener("input", () => {
    contentEl.focus();
    try {
      document.execCommand("hiliteColor", false, highlightInput.value);
    } catch (e) {
      document.execCommand("backColor", false, highlightInput.value);
    }
    scheduleAutosave();
  });

  /* ------------------------------- Portada -------------------------------- */
  templateSelect.addEventListener("change", () => {
    note.templateId = templateSelect.value || null;
    applyCoverPreview();
    scheduleAutosave();
  });

  coverInput.addEventListener("change", () => {
    const file = coverInput.files && coverInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      note.cover = reader.result; // Base64 data URL
      applyCoverPreview();
      scheduleAutosave();
    };
    reader.readAsDataURL(file);
  });

  removeCoverBtn.addEventListener("click", () => {
    note.cover = null;
    coverInput.value = "";
    applyCoverPreview();
    scheduleAutosave();
  });

  pinToggle.addEventListener("change", () => {
    note.pinned = pinToggle.checked;
    scheduleAutosave();
  });

  /* ------------------------------ Validación ------------------------------ */
  function validateTitle() {
    const valid = titleInput.value.trim().length > 0;
    titleError.classList.toggle("hidden", valid);
    titleInput.classList.toggle("ring-2", !valid);
    titleInput.classList.toggle("ring-red-400", !valid);
    return valid;
  }

  titleInput.addEventListener("input", () => {
    if (!titleError.classList.contains("hidden")) validateTitle();
    scheduleAutosave();
  });

  contentEl.addEventListener("input", scheduleAutosave);

  /* ------------------------------ Guardado -------------------------------- */
  function collectState() {
    note.title = titleInput.value.trim();
    note.content = contentEl.innerHTML;
    note.updatedAt = new Date().toISOString();
    if (!note.createdAt) note.createdAt = note.updatedAt;
    note.id = noteId;
    return note;
  }

  function persist(silent) {
    collectState();
    return window.SocialNotesDB.put(currentStore, note).then(() => {
      if (autosaveIndicator) {
        autosaveIndicator.textContent = silent ? "Guardado automático · " + new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }) : "Guardado";
      }
    });
  }

  function scheduleAutosave() {
    getAutosaveInterval().then((interval) => {
      clearTimeout(autosaveTimer);
      if (!interval) return; // autoguardado desactivado
      autosaveTimer = setTimeout(() => persist(true), interval);
    });
  }

  function getAutosaveInterval() {
    return window.SocialNotesDB.getSetting("snotes-autosave-interval", null).then((dbValue) => {
      if (dbValue !== null) return Number(dbValue);
      try {
        const local = localStorage.getItem("snotes-autosave-interval");
        return local !== null ? Number(local) : 5000;
      } catch (e) {
        return 5000;
      }
    });
  }

  saveBtn.addEventListener("click", () => {
    if (!validateTitle()) {
      titleInput.focus();
      window.showToast("El título es obligatorio para guardar la nota");
      return;
    }
    collectState();
    if (currentStore === "drafts") {
      window.SocialNotesDB.moveRecord("drafts", "notes", note.id, note).then(() => {
        currentStore = "notes";
        window.showToast("Nota guardada");
        if (autosaveIndicator) autosaveIndicator.textContent = "Guardado";
      });
    } else {
      window.SocialNotesDB.put("notes", note).then(() => {
        window.showToast("Nota guardada");
        if (autosaveIndicator) autosaveIndicator.textContent = "Guardado";
      });
    }
  });

  /* Guardado de emergencia: si el usuario cierra/minimiza, no perdemos texto
     aunque no haya pasado el intervalo de autoguardado configurado. */
  window.SocialNotesDB.onEmergencySave(() => ({
    store: currentStore,
    record: collectState(),
  }));
})();
