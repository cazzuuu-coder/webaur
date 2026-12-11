(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const toggle = document.querySelector(".menu-toggle");
  const panel = document.querySelector(".nav-panel");
  const header = document.querySelector(".site-header");
  const cfg = window.WEBAUR_SITE || {};
  const email = String(cfg.CONTACT_EMAIL || "").trim();
  const fi = document.documentElement.lang === "fi";
  const WEB3_ENDPOINT = "https://api.web3forms.com/submit";
  const WEB3_PLACEHOLDER = "YOUR_WEB3FORMS_ACCESS_KEY";

  function web3Key() {
    const key = String(cfg.WEB3FORMS_ACCESS_KEY || "").trim();
    if (!key || key === WEB3_PLACEHOLDER || /^YOUR_/i.test(key)) return "";
    return key;
  }

  function setMenu(open) {
    if (!toggle || !panel) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open
      ? (fi ? "Sulje valikko" : "Close menu")
      : (fi ? "Avaa valikko" : "Open menu"));
    panel.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    if (open) {
      const first = panel.querySelector("a");
      if (first) first.focus();
    } else {
      toggle.focus();
    }
  }

  if (toggle && panel) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
      }
      if (e.key === "Tab" && toggle.getAttribute("aria-expanded") === "true") {
        const focusable = [toggle].concat(Array.from(panel.querySelectorAll("a, button")));
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    panel.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 767 && toggle.getAttribute("aria-expanded") === "true") setMenu(false);
    });
  }

  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  if (reduce) document.querySelectorAll(".reveal").forEach(function (el) { el.style.animation = "none"; });

  // Email links are rendered in the HTML; js/site-config.js stays the source of truth.
  document.querySelectorAll("[data-email-slot]").forEach(function (slot) {
    if (!email) {
      var wrap = slot.closest(".js-email-wrap") || slot;
      wrap.hidden = true;
      return;
    }
    var a = slot;
    if (slot.tagName !== "A") {
      a = document.createElement("a");
      slot.replaceChildren(a);
    }
    a.href = "mailto:" + email;
    a.textContent = email;
  });

  var params = new URLSearchParams(window.location.search);
  var pkg = (params.get("package") || "").toLowerCase();
  var budget = document.getElementById("budget");
  if (budget && pkg) {
    var options = Array.from(budget.options);
    var found = options.find(function (o) { return (o.value || "").toLowerCase().indexOf(pkg) !== -1; });
    if (found) budget.value = found.value;
  }

  var form = document.querySelector("form[name='contact']");
  if (form) {
    var alertBox = document.getElementById("form-status");
    var submitBtn = form.querySelector("[type='submit']");
    var accessKey = form.querySelector("[name='access_key']");
    var i18n = fi ? {
      required: "Tämä kenttä on pakollinen.",
      email: "Anna kelvollinen sähköpostiosoite.",
      consent: "Tarvitsemme suostumuksesi, jotta voimme vastata viestiisi.",
      sending: "Lähetetään…",
      success: "Kiitos. Tarjouspyyntö on lähetetty, ja vastaamme sähköpostitse.",
      error: "Lähetys ei onnistunut. Yritä uudelleen tai kirjoita suoraan osoitteeseen ",
      unconfigured: "Lomakkeen lähetystä ei ole vielä otettu käyttöön, joten viestiä ei lähetetty. Kirjoita suoraan osoitteeseen ",
      send: "Lähetä tarjouspyyntö",
      subject: "Tarjouspyyntö"
    } : {
      required: "This field is required.",
      email: "Please enter a valid email address.",
      consent: "Please confirm we may use this information to reply.",
      sending: "Sending…",
      success: "Thank you. Your request has been sent, and we will reply by email.",
      error: "The request could not be sent. Please try again, or write directly to ",
      unconfigured: "Sending is not switched on for this form yet, so nothing was sent. Write directly to ",
      send: "Send request",
      subject: "Quote request"
    };

    if (submitBtn) {
      submitBtn.textContent = i18n.send;
      submitBtn.setAttribute("data-label", i18n.send);
    }
    if (accessKey) accessKey.value = web3Key();

    function showAlert(kind, text, mail) {
      if (!alertBox) return;
      alertBox.hidden = false;
      alertBox.classList.remove("is-error", "is-success", "is-info");
      if (kind) alertBox.classList.add("is-" + kind);
      alertBox.textContent = text;
      if (mail) {
        var a = document.createElement("a");
        a.href = "mailto:" + mail;
        a.textContent = mail;
        alertBox.appendChild(a);
        alertBox.appendChild(document.createTextNode("."));
      }
      alertBox.focus();
    }

    function msg(el, text) {
      var err = el.parentElement.querySelector(".field-error");
      if (!err) {
        err = document.createElement("p");
        err.className = "field-error";
        err.id = el.id + "-error";
        el.parentElement.appendChild(err);
      }
      el.setAttribute("aria-invalid", text ? "true" : "false");
      if (text) el.setAttribute("aria-describedby", err.id);
      else el.removeAttribute("aria-describedby");
      err.textContent = text || "";
      err.hidden = !text;
    }

    function validateField(el) {
      if (el.type === "checkbox") {
        if (!el.checked) { msg(el, i18n.consent); return false; }
      } else if (!el.value.trim()) { msg(el, i18n.required); return false; }
      else if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim())) { msg(el, i18n.email); return false; }
      msg(el, "");
      return true;
    }

    function validate() {
      var ok = true, first = null;
      form.querySelectorAll("[required]").forEach(function (el) {
        if (!validateField(el)) { ok = false; if (!first) first = el; }
      });
      if (first) first.focus();
      return ok;
    }

    // Validate a field only after the visitor has interacted with it, so errors
    // never appear on fields they have not reached yet (and the layout stays put).
    form.querySelectorAll("[required]").forEach(function (el) {
      el.addEventListener("blur", function () {
        if (el.value.trim() || el.getAttribute("aria-invalid") === "true") validateField(el);
      });
      el.addEventListener(el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input", function () {
        if (el.getAttribute("aria-invalid") === "true") validateField(el);
      });
    });

    function fieldValue(name) {
      var el = form.elements[name];
      return el ? String(el.value || "").trim() : "";
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) return;
      var hp = form.querySelector("[name='company-website']");
      var bot = form.querySelector("[name='botcheck']");
      if ((hp && hp.value) || (bot && bot.checked)) return;

      var key = web3Key();
      if (!key) {
        form.classList.add("is-unconfigured");
        showAlert("info", i18n.unconfigured, email);
        return;
      }

      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = i18n.sending; }
      var data = new FormData(form);
      data.delete("company-website");
      data.set("access_key", key);
      var business = fieldValue("business");
      data.set("subject", i18n.subject + (business ? " – " + business : ""));
      data.set("from_name", fieldValue("name") || "WEBAUR");
      var budget = form.querySelector("#budget");
      if (budget && budget.value && budget.selectedIndex >= 0) {
        data.set("budget", budget.options[budget.selectedIndex].text);
      }
      var visitorEmail = fieldValue("email");
      if (visitorEmail) data.set("replyto", visitorEmail);

      fetch(WEB3_ENDPOINT, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" }
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          if (!res.ok || !body || body.success !== true) throw new Error("web3forms");
          form.reset();
          if (accessKey) accessKey.value = key;
          showAlert("success", i18n.success);
        });
      }).catch(function () {
        showAlert("error", i18n.error, email);
      }).finally(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitBtn.getAttribute("data-label") || i18n.send;
        }
      });
    });
  }

  var blocks = document.querySelectorAll("main .section, .page-hero, .cta-band, .pkg-group, .folio-project, .terms");
  var first = document.querySelector("main > section, main > .section");
  blocks.forEach(function (el) {
    if (el !== first) el.classList.add("rise-block");
  });
  var viewLine = false;
  try { viewLine = window.CSS && CSS.supports("animation-timeline: view()"); } catch (err) { viewLine = false; }
  if (!reduce && !viewLine && "IntersectionObserver" in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        seen.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -4% 0px", threshold: 0.02 });
    document.querySelectorAll(".rise-block").forEach(function (el) { seen.observe(el); });
    var frames = document.querySelectorAll(".frame-screen img, .device-desktop .screen img");
    var ticking = false;
    var shiftFrames = function () {
      ticking = false;
      var vh = window.innerHeight || 1;
      frames.forEach(function (img) {
        var r = img.getBoundingClientRect();
        if (r.bottom < -40 || r.top > vh + 40) return;
        var y = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
        img.style.setProperty("--shift", ((0.45 - y) * 18).toFixed(2) + "%");
      });
    };
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(shiftFrames);
    }, { passive: true });
    shiftFrames();
  }
})();
