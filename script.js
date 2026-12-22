// Aanmeldingen worden via eigen PHP-endpoint direct gemaild naar CONTACT_EMAIL.
const CONTACT_EMAIL = "info@tjprojects.nl";
const CC_EMAIL = "arpadroid@gmail.com";
const ENDPOINT = "https://arpanet.synology.me/3dprintdoetinchem/";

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
  const summaryWrap = document.getElementById("summary-wrap");
  const confirmTitle = document.getElementById("confirm-title");
  const submitBtn = form.querySelector('button[type="submit"]');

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
    return "mailto:" + CONTACT_EMAIL + "?cc=" + CC_EMAIL + "&subject=" + encodeURIComponent(subject(d)) + "&body=" + encodeURIComponent(body(d));
  }

  function showConfirm(title, text, d, withFallback) {
    form.hidden = true;
    confirmTitle.textContent = title;
    confirmText.textContent = text;
    summaryWrap.hidden = !withFallback;
    if (withFallback) {
      summaryEl.value = "Aan: " + CONTACT_EMAIL + "\nOnderwerp: " + subject(d) + "\n\n" + body(d).replace(/\r\n/g, "\n");
      mailLink.href = mailtoUrl(d);
      copyStatus.textContent = "";
    }
    confirmEl.hidden = false;
    confirmEl.focus();
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    errorEl.hidden = true;
    const d = collect();
    if (!d.naam) return showError("Vul je naam in.", form.naam);
    if (!d.adres) return showError("Vul je straat en huisnummer in.", form.adres);
    if (!d.postcode) return showError("Vul je postcode in.", form.postcode);
    if (!d.woonplaats) return showError("Vul je woonplaats in.", form.woonplaats);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return showError("Vul een geldig e-mailadres in.", form.email);
    if (!d.avonden.length) return showError("Kies op welke avond(en) je kunt.", form.querySelector('input[name="avond"]'));

    const payload = {
      _subject: subject(d),
      _replyto: d.email,
      _cc: CC_EMAIL,
      _template: "table",
      _captcha: "false",
      _honey: form._honey.value,
      "Naam": d.naam,
      "Adres": d.adres,
      "Postcode en woonplaats": d.postcode + " " + d.woonplaats,
      "E-mail": d.email,
      "Telefoon": d.telefoon || "Niet opgegeven",
      "Beschikbare avond(en)": d.avonden.join(" en "),
      "Eventuele voorkeur": d.voorkeur || "Geen voorkeur",
      "Ervaring / opmerkingen": d.bericht || "Geen",
    };

    const label = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Bezig met versturen...";
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !(data.success === true || data.success === "true")) throw new Error("niet verstuurd");
      showConfirm("Bedankt " + d.naam + "!", "Je aanmelding is verstuurd. We nemen contact met je op zodra de groep compleet is.", d, false);
      form.reset();
    } catch (err) {
      showConfirm("Versturen lukte even niet", "Sorry, er ging iets mis bij het versturen. Je aanmelding is niet verloren: klik op ‘Open e-mail’ of kopieer de tekst hieronder en mail die naar " + CONTACT_EMAIL + ".", d, true);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = label;
    }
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
