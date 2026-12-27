/** ui.js — reusable components: element builder, photos, toast and modal. */
window.WTF = window.WTF || {};

(function () {
  // Builds an element. Text is always set as text, never parsed as HTML.
  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => {
      if (key === "class") node.className = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value);
    });
    node.append(...children.flat().filter((c) => c !== null && c !== undefined));
    return node;
  }

  function toast(message) {
    const region = document.getElementById("toasts");
    const item = el("div", { class: "toast" }, message);
    region.append(item);
    setTimeout(() => item.remove(), 5000);
  }

  // One <dialog> reused by every modal. The browser handles focus trapping and Escape.
  const modal = {
    open(title, ...content) {
      const dialog = document.getElementById("modal");
      dialog.querySelector("#modal-title").textContent = title;
      dialog.querySelector(".modal__body").replaceChildren(...content);
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
    },
    close() { document.getElementById("modal").close(); },
    init() {
      const dialog = document.getElementById("modal");
      dialog.querySelector(".modal__close").addEventListener("click", modal.close);
      dialog.addEventListener("click", (e) => { if (e.target === dialog) modal.close(); });
    }
  };

  // Any photo that fails to load shows a placeholder instead.
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (img.tagName !== "IMG" || img.dataset.failed) return;
    img.dataset.failed = "true";
    img.src = "assets/images/photo-fallback.svg";
    const caption = img.closest(".hero__photo")?.querySelector("figcaption");
    if (caption) caption.hidden = true;
  }, true);

  WTF.ui = { el, toast, modal };
})();
