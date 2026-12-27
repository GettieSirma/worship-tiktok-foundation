/**
 * api.js — the only place the UI talks to "a server".
 * Today each call is simulated in memory: nothing is sent or stored.
 * For the full-stack phase, replace each body with fetch(`${apiBaseUrl}/...`).
 * The server must re-validate all input and issue official IDs.
 */
window.WTF = window.WTF || {};

(function () {
  let sampleSequence = 0; // resets on reload, on purpose: this is not a registry
  const wait = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 600));

  WTF.api = {
    // Future: POST /members
    registerMember(member) {
      sampleSequence += 1;
      const number = `${WTF.config.memberPrefix}-${new Date().getFullYear()}-${String(sampleSequence).padStart(4, "0")}`;
      return wait({ membershipNumber: number, isSample: true, firstName: member.fullName.trim().split(/\s+/)[0] });
    },
  };
})();
