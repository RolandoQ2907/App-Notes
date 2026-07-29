/* =========================================================================
   db.js
   Wrapper nativo (sin dependencias) sobre IndexedDB. Local-First: toda la
   persistencia vive en el navegador del cliente, sin backend.

   Object stores:
     - notes    (keyPath: id)  → notas activas / fijadas
     - drafts   (keyPath: id)  → borradores pendientes (autoguardado del editor)
     - trash    (keyPath: id)  → notas eliminadas (recuperables)
     - settings (keyPath: key) → pares clave/valor de configuración

   Las portadas subidas por el usuario se guardan como Base64 (data URL)
   dentro del propio registro de la nota: así el backup JSON exportado en
   settings.js incluye las imágenes sin pasos extra de conversión.
   ========================================================================= */

(function (window) {
  "use strict";

  const DB_NAME = "social-notes-db";
  const DB_VERSION = 1;
  const STORES = ["notes", "drafts", "trash", "settings"];

  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);

      req.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains("notes")) {
          db.createObjectStore("notes", { keyPath: "id" }).createIndex("updatedAt", "updatedAt");
        }
        if (!db.objectStoreNames.contains("drafts")) {
          db.createObjectStore("drafts", { keyPath: "id" }).createIndex("updatedAt", "updatedAt");
        }
        if (!db.objectStoreNames.contains("trash")) {
          db.createObjectStore("trash", { keyPath: "id" }).createIndex("deletedAt", "deletedAt");
        }
        if (!db.objectStoreNames.contains("settings")) {
          db.createObjectStore("settings", { keyPath: "key" });
        }
      };

      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error("IndexedDB bloqueada por otra pestaña."));
    });
    return dbPromise;
  }

  function tx(storeName, mode) {
    return openDB().then((db) => db.transaction(storeName, mode).objectStore(storeName));
  }

  function reqToPromise(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function getAll(storeName) {
    return tx(storeName, "readonly").then((store) => reqToPromise(store.getAll()));
  }

  function get(storeName, id) {
    return tx(storeName, "readonly").then((store) => reqToPromise(store.get(id)));
  }

  function put(storeName, record) {
    return tx(storeName, "readwrite").then((store) => reqToPromise(store.put(record)));
  }

  function del(storeName, id) {
    return tx(storeName, "readwrite").then((store) => reqToPromise(store.delete(id)));
  }

  function clear(storeName) {
    return tx(storeName, "readwrite").then((store) => reqToPromise(store.clear()));
  }

  /** Mueve un registro de un store a otro (usado para promover borrador→nota,
   *  enviar a papelera, o restaurar). Aplica un patch opcional al vuelo. */
  function moveRecord(fromStore, toStore, id, patch) {
    return get(fromStore, id).then((record) => {
      if (!record) return null;
      const updated = Object.assign({}, record, patch || {});
      return openDB().then((db) => {
        const transaction = db.transaction([fromStore, toStore], "readwrite");
        transaction.objectStore(toStore).put(updated);
        transaction.objectStore(fromStore).delete(id);
        return new Promise((resolve, reject) => {
          transaction.oncomplete = () => resolve(updated);
          transaction.onerror = () => reject(transaction.error);
        });
      });
    });
  }

  function genId() {
    return "n_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
  }

  /* ---------------------------- settings ------------------------------ */
  function getSetting(key, fallback) {
    return get("settings", key).then((row) => (row ? row.value : fallback));
  }

  function setSetting(key, value) {
    return put("settings", { key, value });
  }

  /* ------------------------ guardado de emergencia --------------------- */
  /* Escucha visibilitychange / pagehide UNA sola vez y, si hay un callback
     de emergencia registrado (típicamente por editor.js con la nota en
     curso), fuerza su guardado inmediato en IndexedDB. */
  let emergencyCallback = null;

  function onEmergencySave(callback) {
    emergencyCallback = callback;
  }

  function runEmergencySave(reason) {
    if (typeof emergencyCallback !== "function") return;
    try {
      const payload = emergencyCallback(reason);
      if (payload && payload.record && payload.record.id) {
        const store = payload.store === "notes" ? "notes" : "drafts";
        put(store, payload.record).catch(() => {});
      }
    } catch (e) {
      /* silencioso: nunca debe romper el cierre de la pestaña */
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") runEmergencySave("visibilitychange");
  });
  window.addEventListener("pagehide", () => runEmergencySave("pagehide"));

  /* ------------------------------ backups ------------------------------ */
  function exportAll() {
    return Promise.all(STORES.map((s) => getAll(s))).then(([notes, drafts, trash, settings]) => ({
      app: "social-notes",
      version: DB_VERSION,
      exportedAt: new Date().toISOString(),
      notes,
      drafts,
      trash,
      settings,
    }));
  }

  function importAll(backup) {
    if (!backup || typeof backup !== "object") return Promise.reject(new Error("Backup inválido"));
    const ops = [];
    STORES.forEach((storeName) => {
      const rows = Array.isArray(backup[storeName]) ? backup[storeName] : [];
      rows.forEach((row) => ops.push(put(storeName, row)));
    });
    return Promise.all(ops);
  }

  window.SocialNotesDB = {
    STORES,
    openDB,
    getAll,
    get,
    put,
    delete: del,
    clear,
    moveRecord,
    genId,
    getSetting,
    setSetting,
    onEmergencySave,
    exportAll,
    importAll,
  };
})(window);
