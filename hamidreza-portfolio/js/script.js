(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = window.matchMedia("(pointer: fine)").matches;

  /* ============ CONTACT CONFIG ============ */
  const CONTACT = {
    telegramUsername: "HZ_HAMID",
    phoneIntl: "989143889499" // used for wa.me (no + / no leading 0)
  };

  /* ============ LANGUAGE ============ */
  const body = document.body;
  const html = document.documentElement;
  let currentLang = localStorage.getItem("hz_lang") || "fa";

  function applyTranslations(lang) {
    const dict = I18N[lang];
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) el.textContent = dict[key];
    });
    document.title = lang === "fa"
      ? "حمیدرضا لطفی — طراح و توسعه‌دهنده‌ی فول‌استک"
      : "Hamidreza Lotfi — Full-Stack Designer & Developer";
  }

  function setLanguage(lang, { skipReveal } = {}) {
    currentLang = lang;
    localStorage.setItem("hz_lang", lang);
    html.lang = lang === "fa" ? "fa" : "en";
    html.dir = lang === "fa" ? "rtl" : "ltr";
    body.classList.toggle("lang-en", lang === "en");
    body.classList.toggle("lang-fa", lang === "fa");

    const cur = document.querySelector(".lang-current");
    const oth = document.querySelector(".lang-other");
    if (cur && oth) {
      cur.textContent = lang === "fa" ? "FA" : "EN";
      oth.textContent = lang === "fa" ? "EN" : "FA";
    }

    applyTranslations(lang);
    rebuildTerminal(lang);
    rebuildMobileNav(lang);
  }

  document.getElementById("langSwitch").addEventListener("click", () => {
    setLanguage(currentLang === "fa" ? "en" : "fa");
  });

  /* ============ HEADER SCROLL STATE ============ */
  const header = document.getElementById("siteHeader");
  const onScroll = () => {
    header.classList.toggle("scrolled", window.scrollY > 30);
    const toTop = document.getElementById("toTop");
    toTop.classList.toggle("show", window.scrollY > 600);
  };
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  document.getElementById("toTop").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  /* ============ MOBILE NAV ============ */
  const navToggle = document.getElementById("navToggle");
  let mobilePanel = null;

  function buildMobilePanel(lang) {
    if (mobilePanel) mobilePanel.remove();
    mobilePanel = document.createElement("div");
    mobilePanel.className = "mobile-nav-panel";
    mobilePanel.id = "mobileNavPanel";
    const labels = NAV_LABELS[lang];
    mobilePanel.innerHTML = `
      <a href="#about" data-target="about">${labels.about}</a>
      <a href="#stack" data-target="stack">${labels.stack}</a>
      <a href="#contact" data-target="contact">${labels.contact}</a>
    `;
    document.body.appendChild(mobilePanel);
    mobilePanel.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => closeMobileNav());
    });
  }

  function rebuildMobileNav(lang) {
    const wasOpen = mobilePanel && mobilePanel.classList.contains("open");
    buildMobilePanel(lang);
    if (wasOpen) mobilePanel.classList.add("open");
  }

  function closeMobileNav() {
    if (mobilePanel) mobilePanel.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  navToggle.addEventListener("click", () => {
    const open = mobilePanel.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  });

  /* ============ TERMINAL TYPING ANIMATION ============ */
  const terminalBody = document.getElementById("terminalBody");
  let terminalTimer = null;

  function rebuildTerminal(lang) {
    if (terminalTimer) clearTimeout(terminalTimer);
    terminalBody.innerHTML = "";
    const dict = I18N[lang];
    const lines = [
      [dict.term_l1_cmd, dict.term_l1_out],
      [dict.term_l2_cmd, dict.term_l2_out],
      [dict.term_l3_cmd, dict.term_l3_out],
      [dict.term_l4_cmd, dict.term_l4_out]
    ];

    if (prefersReducedMotion) {
      lines.forEach(([cmd, out]) => {
        terminalBody.insertAdjacentHTML("beforeend",
          `<div class="term-line"><span class="term-prompt">$</span><span>${cmd}</span></div>
           <div class="term-line"><span class="term-out">${out}</span></div>`);
      });
      return;
    }
    typeLines(lines, 0);
  }

  function typeLines(lines, idx) {
    if (idx >= lines.length) {
      terminalTimer = setTimeout(() => {
        terminalBody.innerHTML = "";
        typeLines(lines, 0);
      }, 3200);
      return;
    }
    const [cmd, out] = lines[idx];
    const cmdLine = document.createElement("div");
    cmdLine.className = "term-line";
    cmdLine.innerHTML = `<span class="term-prompt">$</span><span class="typed-cmd"></span><span class="term-caret"></span>`;
    terminalBody.appendChild(cmdLine);
    const typedCmd = cmdLine.querySelector(".typed-cmd");
    const caret = cmdLine.querySelector(".term-caret");

    let i = 0;
    const typeChar = () => {
      if (i <= cmd.length) {
        typedCmd.textContent = cmd.slice(0, i);
        i++;
        terminalTimer = setTimeout(typeChar, 38);
      } else {
        caret.remove();
        const outLine = document.createElement("div");
        outLine.className = "term-line";
        outLine.innerHTML = `<span class="term-out">${out}</span>`;
        terminalTimer = setTimeout(() => {
          terminalBody.appendChild(outLine);
          terminalTimer = setTimeout(() => typeLines(lines, idx + 1), 520);
        }, 260);
      }
    };
    typeChar();
  }

  /* ============ SCROLL REVEAL ============ */
  const revealEls = document.querySelectorAll(".reveal-up");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add("in"));
  }

  /* ============ CURSOR GLOW ============ */
  const glow = document.getElementById("cursorGlow");
  if (isFinePointer && !prefersReducedMotion) {
    document.addEventListener("mousemove", (e) => {
      glow.classList.add("active");
      glow.style.left = e.clientX + "px";
      glow.style.top = e.clientY + "px";
    }, { passive: true });
    document.addEventListener("mouseleave", () => glow.classList.remove("active"));
  }

  /* ============ STACK CARD TILT ============ */
  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll(".stack-card").forEach(card => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ============ TOAST ============ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3600);
  }

  /* ============ CONTACT FORM ============ */
  const form = document.getElementById("contactForm");
  const fName = document.getElementById("fName");
  const fPhone = document.getElementById("fPhone");
  const fMsg = document.getElementById("fMsg");
  const waFallback = document.getElementById("waFallback");
  const copyFallback = document.getElementById("copyFallback");

  function validateField(el, testFn) {
    const field = el.closest(".field");
    const ok = testFn(el.value.trim());
    field.classList.toggle("invalid", !ok);
    return ok;
  }

  function isValidPhone(v) {
    const digits = v.replace(/[\s\-]/g, "");
    return /^(\+?\d{8,15})$/.test(digits);
  }

  function buildMessage() {
    const name = fName.value.trim();
    const phone = fPhone.value.trim();
    const msg = fMsg.value.trim();
    const label = currentLang === "fa"
      ? `پیام جدید از سایت:\n\nنام: ${name}\nموبایل: ${phone}\nپیام: ${msg}`
      : `New message from the website:\n\nName: ${name}\nPhone: ${phone}\nMessage: ${msg}`;
    return label;
  }

  function updateFallbackLinks() {
    const text = encodeURIComponent(buildMessage());
    waFallback.href = `https://wa.me/${CONTACT.phoneIntl}?text=${text}`;
  }
  [fName, fPhone, fMsg].forEach(el => el.addEventListener("input", updateFallbackLinks));
  updateFallbackLinks();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const okName = validateField(fName, v => v.length >= 2);
    const okPhone = validateField(fPhone, isValidPhone);
    const okMsg = validateField(fMsg, v => v.length >= 3);

    if (!okName || !okPhone || !okMsg) {
      showToast(I18N[currentLang].toast_error);
      return;
    }

    const text = encodeURIComponent(buildMessage());
    const tgUrl = `https://t.me/${CONTACT.telegramUsername}?text=${text}`;
    window.open(tgUrl, "_blank", "noopener,noreferrer");
    showToast(I18N[currentLang].toast_success);
    form.reset();
    updateFallbackLinks();
  });

  copyFallback.addEventListener("click", async () => {
    const text = buildMessage();
    try {
      await navigator.clipboard.writeText(text);
      showToast(I18N[currentLang].toast_copied);
    } catch {
      showToast(I18N[currentLang].toast_error);
    }
  });

  /* ============ COPY CONTACT CHIPS ============ */
  document.querySelectorAll(".contact-chip[data-copy]").forEach(chip => {
    chip.addEventListener("click", async (e) => {
      const value = chip.getAttribute("data-copy");
      if (!navigator.clipboard) return;
      e.preventDefault();
      try {
        await navigator.clipboard.writeText(value);
        showToast(I18N[currentLang].toast_copied_value);
        setTimeout(() => { window.location.href = chip.getAttribute("href"); }, 250);
      } catch {
        window.location.href = chip.getAttribute("href");
      }
    });
  });

  /* ============ INIT ============ */
  setLanguage(currentLang);
})();
