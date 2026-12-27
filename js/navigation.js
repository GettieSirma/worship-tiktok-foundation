/** navigation.js — mobile menu, smooth scrolling, active link and back-to-top. */
window.WTF = window.WTF || {};

WTF.navigation = {
  init() {
    const header = document.querySelector(".site-header");
    const toggle = document.querySelector(".nav-toggle");
    const menu = document.getElementById("site-menu");
    const toTop = document.getElementById("to-top");
    const links = [...menu.querySelectorAll('a[href^="#"]:not(.btn)')];
    const sections = links.map((a) => document.querySelector(a.getAttribute("href")));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const setOpen = (open) => {
      header.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.querySelector("span").textContent = open ? "Close" : "Menu";
      document.body.classList.toggle("no-scroll", open);
    };
    toggle.addEventListener("click", () => setOpen(!header.classList.contains("is-open")));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && header.classList.contains("is-open")) { setOpen(false); toggle.focus(); }
    });
    window.matchMedia("(min-width: 1101px)").addEventListener("change", () => setOpen(false));

    document.addEventListener("click", (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor || anchor.hash.length < 2) return;
      const target = document.querySelector(anchor.hash);
      if (!target) return;
      e.preventDefault();
      setOpen(false);
      target.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth" });
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      history.replaceState(null, "", anchor.hash);
    });

    const onScroll = () => {
      // The active section is the last one whose top has passed the upper third of the screen.
      const line = window.innerHeight * 0.35;
      const atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
      let current = 0;
      sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) current = i; });
      if (atEnd) current = sections.length - 1;
      links.forEach((a, i) => {
        if (i === current) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
      toTop.hidden = window.scrollY < 700;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduced.matches ? "auto" : "smooth" });
      document.querySelector(".brand").focus({ preventScroll: true });
    });
  }
};
