/** main.js — starts each module. One failing module does not stop the others. */
(function () {
  document.getElementById("year").textContent = new Date().getFullYear();
  WTF.ui.modal.init();
  ["interactions", "forms", "membership", "donations", "navigation"].forEach((name) => {
    try { WTF[name].init(); } catch (error) { console.error(`Could not start ${name}:`, error); }
  });
})();
