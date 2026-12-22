// Zet hier later je formulier-endpoint (bijv. Formspree: "https://formspree.io/f/xxxxxxx").
// Zolang dit leeg is, opent de site een kant-en-klare e-mail naar CONTACT_EMAIL
// en toont een bevestiging met een samenvatting om te kopiëren.
const FORM_ENDPOINT = "";
const CONTACT_EMAIL = "info@tjprojects.nl";
const MAIL_SUBJECT = "Interesse 3D-print cursus Doetinchem";

(function () {
  const form = document.getElementById("signup-form");
  const errorEl = document.getElementById("form-error");
  const confirmEl = document.getElementById("confirm");
  const confirmText = document.getElementById("confirm-text");
  const summaryWrap = document.getElementById("summary-wrap");
  const summaryEl = document.getElementById("summary");
  const mailLink = document.getElementById("mail-link");
  const copyBtn = document.getElementById("copy-btn");
  const copyStatus = document.getElementById("copy-status");
  const againBtn = document.getElementById("again-btn");

  function showError(msg, focusEl) {
    errorEl.textContent = msg;
    errorEl.hidden = false;
    if (focusEl) focusEl.focus();
  }

  function collect() {
    const naam = form.naam.value.trim();
    const email = form.email.value.trim();
    const avonden = Array.from(form.querySelectorAll('input[name="avond"]:checked')).map((c) => c.value);
    const voorkeur = form.voorkeur.value;
    const bericht = form.bericht.value.trim();
    return { naam, email, avonden, voorkeur, bericht };
  }

  function summaryText(d) {
    return [
      "Aanmelding 3D-printcursus Doetinchem",
      "",
      "Naam: " + d.naam,
      "E-mailadres: " + d.email,
      "Beschikbaar op: " + (d.avonden.length ? d.avonden.join(", ") : "niet opgegeven"),
      "Voorkeur: " + (d.voorkeur || "geen voorkeur"),
      "Bericht: " + (d.bericht || "-"),
    ].join("\n");
  }

  function mailtoUrl(d) {
    return "mailto:" + CONTACT_EMAIL +
      "?subject=" + encodeURIComponent(MAIL_SUBJECT) +
      "&body=" + encodeURIComponent(summaryText(d) + "\n");
  }

  function showConfirm(text, d, withMailFallback) {
    form.hidden = true;
    confirmText.textContent = text;
    summaryEl.value = summaryText(d);
    summaryWrap.hidden = false;
    if (withMailFallback) {
      mailLink.hidden = false;
      mailLink.href = mailtoUrl(d);
    } else {
      mailLink.hidden = true;
    }
    copyStatus.textContent = "";
    confirmEl.hidden = false;
    confirmEl.focus();
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    errorEl.hidden = true;
    const d = collect();
    if (!d.naam) return showError("Vul je naam in.", form.naam);
    if (!d.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return showError("Vul een geldig e-mailadres in.", form.email);
    if (!d.avonden.length) return showError("Kies op welke avond(en) je kunt.", form.querySelector('input[name="avond"]'));

    if (FORM_ENDPOINT) {
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ naam: d.naam, email: d.email, beschikbaar: d.avonden.join(", "), voorkeur: d.voorkeur || "geen voorkeur", bericht: d.bericht, _subject: MAIL_SUBJECT }),
        });
        if (!res.ok) throw new Error("status " + res.status);
        showConfirm("Je aanmelding is ontvangen. We laten je weten wanneer de cursus in maart 2027 start.", d, false);
      } catch (err) {
        // Endpoint niet bereikbaar: val terug op e-mail.
        window.location.href = mailtoUrl(d);
        showConfirm("Versturen lukte niet automatisch. We hebben je e-mailprogramma geopend met je aanmelding; druk daar op verzenden. Lukt dat niet, kopieer dan de samenvatting en mail die naar " + CONTACT_EMAIL + ".", d, true);
      } finally {
        btn.disabled = false;
      }
      return;
    }

    window.location.href = mailtoUrl(d);
    showConfirm("We hebben je e-mailprogramma geopend met je aanmelding aan " + CONTACT_EMAIL + ". Druk daar op verzenden om je aanmelding af te ronden. Opent er niets? Kopieer dan de samenvatting en mail die naar " + CONTACT_EMAIL + ".", d, true);
  });

  copyBtn.addEventListener("click", async function () {
    try {
      await navigator.clipboard.writeText(summaryEl.value);
      copyStatus.textContent = "Gekopieerd.";
    } catch (err) {
      summaryEl.select();
      copyStatus.textContent = "Selecteer de tekst en kopieer met Ctrl+C of Cmd+C.";
    }
  });

  againBtn.addEventListener("click", function () {
    form.reset();
    confirmEl.hidden = true;
    form.hidden = false;
    form.naam.focus();
  });
})();
