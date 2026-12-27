/** membership.js — sends each registration to the foundation's email through FormSubmit. */
window.WTF = window.WTF || {};

WTF.membership = {
  init() {
    const { el, modal } = WTF.ui;
    const form = document.getElementById("member-form");
    const country = form.elements.country;
    const regionSlot = document.getElementById("region-slot");

    WTF.data.countries.forEach((c) => country.append(el("option", { value: c }, c)));
    country.value = WTF.config.defaultCountry;

    // Kenya gets a county list; other countries type their region.
    function renderRegion() {
      const isKenya = country.value === "Kenya";

      const control = isKenya
        ? el("select", { name: "region", id: "m-region" }, el("option", { value: "" }, "Choose a county"), WTF.data.kenyaCounties.map((c) => el("option", { value: c }, c)))
        : el("input", { name: "region", id: "m-region", maxlength: "60" });
      const field = regionSlot.parentElement;
      const error = field.querySelector(".field__error");
      if (error.id) control.setAttribute("aria-describedby", error.id);
      regionSlot.replaceChildren(control);
      field.querySelector("label").textContent = isKenya ? "County" : "Region or state";
      field.classList.remove("has-error");
      error.textContent = "";
    }
    country.addEventListener("change", renderRegion);
    form.addEventListener("reset", () => setTimeout(() => { country.value = WTF.config.defaultCountry; renderRegion(); }));
    renderRegion();

    WTF.forms.bind(form, async (v) => {

      if (form.elements._honey.value) return; // filled only by spam bots
      const response = await fetch(`https://formsubmit.co/ajax/${form.dataset.email}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `New member registration: ${v.fullName}`,
          _template: "table",
          "Full name": v.fullName,
          "Phone number": v.phone,
          email: v.email,
          Country: v.country,
          "County or region": v.region,
          "TikTok username": v.tiktok,
          "Preferred contact method": v.contactMethod,
          "Agreed to guidelines": "Yes"
        })

      });
      const result = await response.json();
      // Throwing shows an error message and keeps what was typed.
      if (!response.ok || String(result.success) === "false") throw new Error(result.message);

      form.reset();
      modal.open("Registration sent",
        el("p", {}, `Thank you, ${v.fullName.split(/\s+/)[0]}. The foundation will contact you to confirm your membership.`),
        el("button", { type: "button", class: "btn btn--primary", onclick: modal.close }, "Done"));
    });

    document.getElementById("guidelines-btn").addEventListener("click", () => {
      modal.open("Membership guidelines",
        el("ul", { class: "ticks" }, [...document.querySelectorAll("#guideline-list li")].map((li) => el("li", {}, li.textContent))));
    });
  }

};