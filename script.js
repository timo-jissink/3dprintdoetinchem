// Aanmelden gaat via het mailprogramma van de bezoeker.
const CONTACT_EMAIL = "info@tjprojects.nl";

(function () {
  const form = document.getElementById("signup-form");
  const errorEl = document.getElementById("form-error");
  const confirmEl = document.getElementById("confirm");
  const confirmText = document.getElementById("confirm-text");
  const summaryEl = document.getElementById("summary");
  const mailLink = document.getElementById("mail-link");
  const copyBtn = document.getElementById("copy-btn");
  const copyStatus = document.getElementById("copy-status");
  const againBtn = document.getElementById("again-btn");

  function showError(msg, el) {
    errorEl.textContent = msg;
    errorEl.hidden = false;
    if (el) el.focus();
  }

  function collect() {
    const tel = form.querySelector('[name="telefoon"]');
    return {
      naam: form.naam.value.trim(),
      adres: form.adres.value.trim(),
      postcode: form.postcode.value.trim().toUpperCase(),
      woonplaats: form.woonplaats.value.trim(),
      email: form.email.value.trim(),
      telefoon: tel ? tel.value.trim() : "",
      avonden: Array.from(form.querySelectorAll('input[name="avond"]:checked')).map((c) => c.value),
      voorkeur: form.voorkeur.value,
      bericht: form.bericht.value.trim(),
    };
  }

  function subject(d) {
    return "Aanmelding 3D-print cursus Doetinchem – " + d.naam;
  }

  function body(d) {
    const lines = [
      "Hoi Timo en Paul,",
      "",
      "Ik meld me graag vrijblijvend aan voor de 3D-print cursus in Doetinchem.",
      "",
      "Naam: " + d.naam,
      "Adres: " + d.adres,
      "Postcode en woonplaats: " + d.postcode + " " + d.woonplaats,
      "E-mail: " + d.email,
    ];
    if (d.telefoon) lines.push("Telefoon: " + d.telefoon);
    lines.push("Beschikbare avond(en): " + d.avonden.join(" en "));
    lines.push("Eventuele voorkeur: " + (d.voorkeur || "geen voorkeur"));
    if (d.bericht) lines.push("", "Ervaring / opmerkingen:", d.bericht);
    lines.push("", "Groetjes,", d.naam);
    return lines.join("\r\n");
  }

  function mailtoUrl(d) {
    return "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject(d)) + "&body=" + encodeURIComponent(body(d));
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    errorEl.hidden = true;
    const d = collect();
    if (!d.naam) return showError("Vul je naam in.", form.naam);
    if (!d.adres) return showError("Vul je straat en huisnummer in.", form.adres);
    if (!d.postcode) return showError("Vul je postcode in.", form.postcode);
    if (!d.woonplaats) return showError("Vul je woonplaats in.", form.woonplaats);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return showError("Vul een geldig e-mailadres in.", form.email);
    if (!d.avonden.length) return showError("Kies op welke avond(en) je kunt.", form.querySelector('input[name="avond"]'));

    const url = mailtoUrl(d);
    window.location.href = url;
    form.hidden = true;
    confirmText.textContent = "Je mailprogramma opent nu met je aanmelding aan " + CONTACT_EMAIL + ". Druk daar op verzenden. Opent er niets? Klik op de knop hieronder of kopieer de tekst en mail die zelf naar " + CONTACT_EMAIL + ".";
    summaryEl.value = "Aan: " + CONTACT_EMAIL + "\nOnderwerp: " + subject(d) + "\n\n" + body(d).replace(/\r\n/g, "\n");
    mailLink.href = url;
    copyStatus.textContent = "";
    confirmEl.hidden = false;
    confirmEl.focus();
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
