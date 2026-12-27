/** forms.js — shared validation and the contact form. */
window.WTF = window.WTF || {};

(function () {
  // Each rule returns an error message, or "" when the value is fine.
  const rules = {
    fullName: (v) => (/^\p{L}[\p{L}\p{M}'’.-]*(\s+\p{L}[\p{L}\p{M}'’.-]*)+$/u.test(v) ? "" : "Enter your first and last name, using letters only."),
    name: (v) => (v.length >= 2 ? "" : "Enter your name."),
    phone: (v) => (/^\+?[\d\s()-]+$/.test(v) && v.replace(/\D/g, "").length >= 9 && v.replace(/\D/g, "").length <= 15 ? "" : "Enter a phone number with 9 to 15 digits, for example 0712 345 678."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter an email address such as name@example.com."),
    country: (v) => (v ? "" : "Choose your country."),
    region: (v) => (v.length >= 2 ? "" : "Choose or enter your county or region."),
    tiktok: (v) => (/^@?[A-Za-z0-9_.]{2,24}$/.test(v) && !v.endsWith(".") ? "" : "Use 2 to 24 letters, numbers, underscores or full stops."),
    contactMethod: (v) => (v ? "" : "Choose how we should contact you."),
    agree: (v) => (v ? "" : "Agree to the membership guidelines to continue."),
    subject: (v) => (v ? "" : "Choose a subject."),
    message: (v) => (v.length >= 10 ? "" : "Write at least 10 characters so we can help.")
  };

  function valueOf(form, name) {
    const control = form.elements[name];
    if (control.type === "checkbox") return control.checked ? "yes" : "";
    return control.value.trim();
  }

  function validateField(form, name) {
    const message = rules[name] ? rules[name](valueOf(form, name)) : "";
    const field = form.querySelector(`[data-field="${name}"]`);
    const error = field.querySelector(".field__error");
    error.textContent = message;
    field.classList.toggle("has-error", Boolean(message));
    field.querySelectorAll("input, select, textarea").forEach((c) => c.setAttribute("aria-invalid", String(Boolean(message))));
    return !message;
  }

  // Wires up live validation and calls onValid with the collected values.
  function bind(form, onValid) {
    const fields = [...form.querySelectorAll("[data-field]")];
    fields.forEach((field) => {
      const name = field.dataset.field;
      const error = field.querySelector(".field__error");
      error.id = `${form.id}-${name}-error`;
      field.querySelectorAll("input, select, textarea").forEach((c) => c.setAttribute("aria-describedby", error.id));
      field.addEventListener("focusout", (e) => { if (!field.contains(e.relatedTarget) && valueOf(form, name)) validateField(form, name); });
      ["input", "change"].forEach((type) => field.addEventListener(type, () => { if (field.classList.contains("has-error")) validateField(form, name); }));
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const invalid = fields.filter((f) => !validateField(form, f.dataset.field));
      if (invalid.length) { invalid[0].querySelector("input, select, textarea").focus(); return; }
      const button = form.querySelector('[type="submit"]');
      const label = button.textContent;
      button.disabled = true;
      button.textContent = "Please wait…";
      try {
        await onValid(Object.fromEntries(fields.map((f) => [f.dataset.field, valueOf(form, f.dataset.field)])));
      } catch (error) {
        WTF.ui.toast("That did not go through. Check your connection and try again.");
      } finally {
        button.disabled = false;
        button.textContent = label;
      }
    });
  }

  WTF.forms = {
    bind,
    init() {
      const form = document.getElementById("contact-form");
      // Opens the visitor's email app, addressed to the email shown in index.html.
      bind(form, async (v) => {
        const to = document.getElementById("contact-email").textContent.trim();
        const body = `${v.message}\n\nFrom: ${v.name} (${v.email})`;
        window.location.href = `mailto:${to}?subject=${encodeURIComponent(v.subject)}&body=${encodeURIComponent(body)}`;
        WTF.ui.toast("Send the message from your email app to finish.");
      });
    }
  };
})();
