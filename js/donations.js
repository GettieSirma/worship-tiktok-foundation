/** donations.js — amount selection, then hand-off to Cash App. No payment data is handled here. */
window.WTF = window.WTF || {};

WTF.donations = {
  init() {
    const { el, modal } = WTF.ui;
    const form = document.getElementById("donation-form");
    const custom = document.getElementById("custom-amount");
    const error = document.getElementById("amount-error");
    const button = form.querySelector('[type="submit"]');
    const tag = form.dataset.cashtag;
    const chosen = () => Number(custom.value || form.elements.amount.value || 0);
    const refresh = () => (button.textContent = chosen() > 0 ? `Donate $${chosen()}` : "Donate");

    form.addEventListener("input", (e) => {
      if (e.target === custom) form.querySelectorAll('[name="amount"]').forEach((r) => (r.checked = false));
      else custom.value = "";
      error.textContent = "";
      refresh();
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const amount = chosen();
      if (!Number.isInteger(amount) || amount < 1 || amount > 10000) {
        error.textContent = "Enter a whole amount from $1 to $10,000.";
        custom.focus();
        return;
      }
      modal.open(`Give $${amount}`,
        el("p", {}, `Your gift goes to ${tag} on Cash App. Check the recipient's name before you send.`),
        el("a", { class: "btn btn--primary", href: `https://cash.app/${tag}/${amount}`, target: "_blank", rel: "noopener noreferrer", onclick: modal.close }, "Open Cash App"));
    });
    refresh();
  }
};
