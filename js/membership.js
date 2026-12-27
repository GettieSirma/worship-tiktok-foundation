/** membership.js — registration form and sample membership number. */
window.WTF = window.WTF || {};

WTF.membership = {
  init() {
    const { el, modal, toast } = WTF.ui;
    const form = document.getElementById("member-form");
    const country = form.elements.country;
    const regionSlot = document.getElementById("region-slot");

    WTF.data.countries.forEach((c) => country.append(el("option", { value: c }, c)));
    country.value = WTF.config.defaultCountry;

    // Kenya gets a county list; other countries get a free-text region.
    function renderRegion() {
      const isKenya = country.value === "Kenya";
      const control = isKenya
        ? el("select", { name: "region", id: "m-region" }, el("option", { value: "" }, "Choose a county"), WTF.data.kenyaCounties.map((c) => el("option", { value: c }, c)))
        : el("input", { name: "region", id: "m-region", type: "text", autocomplete: "address-level1", maxlength: "60" });
      const error = regionSlot.parentElement.querySelector(".field__error");
      control.setAttribute("aria-describedby", error.id);
      regionSlot.replaceChildren(control);
      regionSlot.parentElement.querySelector("label").textContent = isKenya ? "County" : "Region or state";
      regionSlot.parentElement.classList.remove("has-error");
      error.textContent = "";
    }
    country.addEventListener("change", renderRegion);
    form.addEventListener("reset", () => setTimeout(() => { country.value = WTF.config.defaultCountry; renderRegion(); }));

    // The region control must exist before validation is bound.
    regionSlot.replaceChildren(el("input", { name: "region" }));
    WTF.forms.bind(form, async (values) => {
      const result = await WTF.api.registerMember(values);
      form.reset();
      modal.open(`Thank you, ${result.firstName}`,
        el("p", {}, "Your sample membership number is"),
        el("p", { class: "member-number" }, result.membershipNumber),
        el("p", { class: "note" }, "This is a demonstration. You have not been registered, nothing was saved, and this number is not official or verifiable. Permanent membership numbers will be generated and stored by the foundation's system."),
        el("button", { type: "button", class: "btn btn--primary", onclick: modal.close }, "Done"));
      toast("Demo registration complete.");
    });
    renderRegion();

    document.getElementById("guidelines-btn").addEventListener("click", () => {
      modal.open("Membership guidelines (draft)",
        el("p", { class: "note" }, "Proposed wording for the foundation to review. These are not yet official rules."),
        el("ul", { class: "ticks" }, [...document.querySelectorAll("#guideline-list li")].map((li) => el("li", {}, li.textContent))));
    });
  }
};
