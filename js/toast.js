/* Utilidad mínima compartida para mostrar un mensaje flotante breve. */
(function (window) {
  "use strict";
  let hideTimer = null;

  function showToast(message) {
    let el = document.getElementById("app-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "app-toast";
      el.className = "toast glass-panel rounded-full text-[rgb(var(--color-ink))]";
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => el.classList.remove("is-visible"), 2200);
  }

  window.showToast = showToast;
})(window);
