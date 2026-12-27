/** interactions.js — behaviour only. The content it works on is written in index.html. */
window.WTF = window.WTF || {};

(function () {
  const all = (s, root) => [...(root || document).querySelectorAll(s)];

  function activities() {
    const { el, modal } = WTF.ui;
    all("[data-more]").forEach((button) => button.addEventListener("click", () => {
      const card = button.closest(".activity");
      modal.open(card.querySelector("h3").textContent,
        ...[...card.querySelector(".more").children].map((n) => n.cloneNode(true)),
        el("a", { class: "btn btn--primary", href: "#contact", onclick: modal.close }, "Contact us"));
    }));
  }

  // Runs only when the testimonials block in index.html is switched on.
  function carousel() {
    const { el } = WTF.ui;
    const root = document.getElementById("testimonials");
    if (!root) return;
    const slides = all(".slide", root);
    const dots = root.querySelector(".carousel__dots");
    let index = 0;
    const show = (i) => {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, n) => (s.hidden = n !== index));
      [...dots.children].forEach((d, n) => d.setAttribute("aria-current", String(n === index)));
    };
    slides.forEach((_, i) => dots.append(el("button", { type: "button", "aria-label": `Show testimonial ${i + 1}`, onclick: () => show(i) })));
    root.querySelector("[data-prev]").addEventListener("click", () => show(index - 1));
    root.querySelector("[data-next]").addEventListener("click", () => show(index + 1));
    show(0);
  }

  // Runs only when the impact figures in index.html are switched on.
  function counters() {
    const figures = all(".stats dd");
    if (!figures.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / 1400, 1);
        figures.forEach((dd) => (dd.textContent = Math.round(dd.dataset.target * p) + (dd.dataset.suffix || "")));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    observer.observe(figures[0]);
  }

  function whatsapp() {
    const service = document.getElementById("whatsapp-service");
    const button = document.getElementById("whatsapp-btn");
    const update = () => {
      const about = service.value ? `, I would like to ask about ${service.value}.` : "";
      button.href = `https://wa.me/${button.dataset.number}?text=${encodeURIComponent("Hello Worship TikTok Foundation" + about)}`;
    };
    service.addEventListener("change", update);
    update();
  }

  function reveals() {
    if (!("IntersectionObserver" in window)) return;
    document.documentElement.classList.add("can-reveal");
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    all(".reveal").forEach((n) => observer.observe(n));
  }

  WTF.interactions = {
    init() { activities(); carousel(); counters(); whatsapp(); reveals(); }
  };
})();
