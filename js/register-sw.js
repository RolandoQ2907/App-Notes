/* Registra el Service Worker. Se incluye en todas las páginas para que
   la app quede disponible offline sin importar por dónde entre el usuario. */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* silencioso: si falla (p.ej. file://) la app sigue funcionando online */
    });
  });
}
