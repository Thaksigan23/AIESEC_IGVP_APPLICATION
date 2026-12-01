/**
 * ===================================================================
 * AIESEC in Vavuniya - Initiative Group VP Elections Landing Website
 *
 * CENTRAL CONFIGURATION
 * Edit the values below to customize email delivery, deadline, and contacts.
 * ===================================================================
 */
const CONFIG = {
  // 1. APPLICATION FORM LINK — Apply buttons scroll here
  applicationFormUrl: "#application-form",

  // 2. Web3Forms access key (email delivery — no backend / no database)
  // Get a free key at https://web3forms.com — create an Access Key with the
  // inbox that should receive applications. Submissions are emailed to that
  // address automatically (the email you use when creating the key).
  // Replace the placeholder below before going live:
  web3formsAccessKey: "YOUR_WEB3FORMS_ACCESS_KEY",

  // Hint only (for operators): responses go to the email tied to the access key above.
  formRecipientHint: "Responses are emailed to the address used when creating the Web3Forms access key.",

  // 3. Optional Google Form fallback (not the primary submit path)
  googleFormUrl:
    "https://docs.google.com/forms/d/1UfAOKVasAlMookQJKndl8PrJrRXgpvBYgZby5Z9xiQc/viewform",

  // 4. APPLICATION DEADLINE (Sri Lanka Standard Time: UTC+5:30)
  // Format: YYYY-MM-DDTHH:mm:ss+05:30
  deadlineDate: "2026-12-11T23:59:59+05:30",

  // 5. DISPLAY LABEL FOR DEADLINE
  deadlineLabel: "11 December 2026 at 23:59 (SLST / UTC+5:30)",

  // 6. CONTACT DETAILS
  contactEmail: "aiesec.vavuniya@aiesec.net",
  contactPhone: "+94771234567",
  contactPhoneDisplay: "+94 77 123 4567",

  // 7. File upload limits (Web3Forms free tier is tight on large attachments)
  maxQuestionnaireBytes: 2 * 1024 * 1024, // 2 MB PDF
  maxPresentationBytes: 5 * 1024 * 1024, // 5 MB PPT/PPTX
  maxPhotoBytes: 2 * 1024 * 1024 // 2 MB image
};

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

/* ===================================================================
   INITIALIZATION
   =================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initApplicationLinks();
  initCountdownTimer();
  initMobileNavigation();
  initApplicationForm();
  initPdfPreview();
  initFileUploadLabels();
  initMobileStickyApply();
  initScrollAnimations();
  initStickyNavbar();
});

/**
 * 1. Sync Apply buttons to #application-form; wire optional Google Form fallback
 */
function initApplicationLinks() {
  const applyLinks = document.querySelectorAll(".js-application-link");
  applyLinks.forEach((link) => {
    link.href = CONFIG.applicationFormUrl;
    link.removeAttribute("target");
    link.removeAttribute("rel");
  });

  const externalFormLinks = document.querySelectorAll(".js-google-form-external");
  externalFormLinks.forEach((link) => {
    link.href = CONFIG.googleFormUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });

  const deadlineLabelEl = document.getElementById("deadline-label-text");
  if (deadlineLabelEl && CONFIG.deadlineLabel) {
    deadlineLabelEl.textContent = CONFIG.deadlineLabel;
  }
}

/**
 * 2. Countdown Timer
 * Calculates difference against Sri Lanka Standard Time (UTC+5:30)
 */
function initCountdownTimer() {
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  const countdownGrid = document.getElementById("countdown-grid");
  const closedMessage = document.getElementById("closed-message");

  const targetTime = new Date(CONFIG.deadlineDate).getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetTime - now;

    if (isNaN(targetTime)) {
      console.warn("Invalid deadlineDate format in CONFIG:", CONFIG.deadlineDate);
      return;
    }

    if (distance <= 0) {
      if (countdownGrid) countdownGrid.style.display = "none";
      if (closedMessage) closedMessage.hidden = false;

      const applyButtons = document.querySelectorAll(".js-application-link");
      applyButtons.forEach((btn) => {
        btn.classList.add("disabled");
        btn.setAttribute("aria-disabled", "true");
        btn.setAttribute("title", "Applications are now closed");
      });

      const form = document.getElementById("igvp-application-form");
      const submitBtn = document.getElementById("form-submit-btn");
      if (form) {
        form.querySelectorAll("input, button").forEach((el) => {
          el.disabled = true;
        });
      }
      if (submitBtn) {
        const label = submitBtn.querySelector(".btn-label");
        if (label) label.textContent = "Applications Closed";
      }
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60 * 60)) / 1000);

    if (daysEl) daysEl.textContent = String(days).padStart(2, "0");
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, "0");
    if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, "0");
    if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

/**
 * 3. Mobile Navigation Menu
 */
function initMobileNavigation() {
  const toggleBtn = document.getElementById("menu-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link, .nav-apply-btn");

  if (!toggleBtn || !navMenu) return;

  function toggleMenu(open) {
    const isExpanded = open !== undefined ? open : toggleBtn.getAttribute("aria-expanded") === "false";
    toggleBtn.setAttribute("aria-expanded", String(isExpanded));
    navMenu.classList.toggle("open", isExpanded);
    document.body.style.overflow = isExpanded ? "hidden" : "";
  }

  toggleBtn.addEventListener("click", () => toggleMenu());

  navLinks.forEach((link) => {
    link.addEventListener("click", () => toggleMenu(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navMenu.classList.contains("open")) {
      toggleMenu(false);
    }
  });

  document.addEventListener("click", (e) => {
    if (
      navMenu.classList.contains("open") &&
      !navMenu.contains(e.target) &&
      !toggleBtn.contains(e.target)
    ) {
      toggleMenu(false);
    }
  });
}

/**
 * 4. Native IGVP application form → Web3Forms email delivery
 */
function initApplicationForm() {
  const form = document.getElementById("igvp-application-form");
  if (!form) return;

  const submitBtn = document.getElementById("form-submit-btn");
  const statusEl = document.getElementById("form-status");
  const successPanel = document.getElementById("form-success-panel");
  const btnLabel = submitBtn ? submitBtn.querySelector(".btn-label") : null;
  const btnLoading = submitBtn ? submitBtn.querySelector(".btn-loading") : null;

  let isSubmitting = false;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    clearFormErrors(form);
    setFormStatus(statusEl, "", null);

    const validation = validateApplicationForm(form);
    if (!validation.ok) {
      showFieldErrors(form, validation.errors);
      setFormStatus(
        statusEl,
        "Please fix the highlighted fields and try again.",
        "error"
      );
      const firstInvalid = form.querySelector(".is-invalid, .form-fieldset.is-invalid");
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    const accessKey = (CONFIG.web3formsAccessKey || "").trim();
    if (!accessKey || accessKey === "YOUR_WEB3FORMS_ACCESS_KEY") {
      setFormStatus(
        statusEl,
        "Form email delivery is not configured yet. Set CONFIG.web3formsAccessKey in script.js (get a free key at https://web3forms.com). You can use the optional Google Form fallback link below in the meantime.",
        "error"
      );
      return;
    }

    isSubmitting = true;
    setSubmittingUI(true, submitBtn, btnLabel, btnLoading);
    setFormStatus(statusEl, "Sending your application…", "loading");

    try {
      const payload = buildWeb3FormsPayload(form, accessKey);
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        body: payload
      });

      let result = null;
      try {
        result = await response.json();
      } catch (_) {
        result = null;
      }

      if (!response.ok || !result || result.success !== true) {
        const apiMessage =
          (result && (result.message || result.error)) ||
          `Submission failed (${response.status}).`;
        const sizeHint =
          /size|large|file|attachment|limit|upload/i.test(String(apiMessage))
            ? " File attachments may exceed the free email provider limit — compress your PDF/photo or use the optional Google Form fallback below."
            : " If large files are the issue, compress them or use the optional Google Form fallback below.";
        throw new Error(`${apiMessage}${sizeHint}`);
      }

      form.hidden = true;
      if (successPanel) successPanel.hidden = false;
      setFormStatus(statusEl, "", null);
      successPanel?.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (err) {
      const message =
        err && err.message
          ? err.message
          : "Something went wrong while sending. Please try again, or use the optional Google Form fallback.";
      setFormStatus(statusEl, message, "error");
    } finally {
      isSubmitting = false;
      setSubmittingUI(false, submitBtn, btnLabel, btnLoading);
    }
  });
}

function setSubmittingUI(busy, submitBtn, btnLabel, btnLoading) {
  if (!submitBtn) return;
  submitBtn.disabled = busy;
  if (btnLabel) btnLabel.hidden = busy;
  if (btnLoading) btnLoading.hidden = !busy;
}

function setFormStatus(statusEl, message, type) {
  if (!statusEl) return;
  if (!message) {
    statusEl.hidden = true;
    statusEl.textContent = "";
    statusEl.classList.remove("is-loading", "is-error", "is-success");
    return;
  }
  statusEl.hidden = false;
  statusEl.textContent = message;
  statusEl.classList.remove("is-loading", "is-error", "is-success");
  if (type) statusEl.classList.add(`is-${type}`);
}

function clearFormErrors(form) {
  form.querySelectorAll(".field-error").forEach((el) => {
    el.hidden = true;
    el.textContent = "";
  });
  form.querySelectorAll(".is-invalid").forEach((el) => {
    el.classList.remove("is-invalid");
  });
  form.querySelectorAll(".form-fieldset.is-invalid").forEach((el) => {
    el.classList.remove("is-invalid");
  });
}

function showFieldErrors(form, errors) {
  Object.entries(errors).forEach(([key, message]) => {
    const errorEl = form.querySelector(`#error-${key}`);
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = false;
    }

    if (key === "vp_position" || key === "dedication") {
      const fieldset = errorEl ? errorEl.closest("fieldset") : null;
      if (fieldset) fieldset.classList.add("is-invalid");
      return;
    }

    const field = form.querySelector(`[name="${key}"]`);
    if (field) field.classList.add("is-invalid");
  });
}

function formatMb(bytes) {
  return (bytes / (1024 * 1024)).toFixed(bytes % (1024 * 1024) === 0 ? 0 : 1);
}

function fieldValue(form, fieldName) {
  const el = form.elements.namedItem(fieldName);
  if (!el || typeof el === "string") return "";
  if (el instanceof RadioNodeList) {
    return (el.value || "").trim();
  }
  return (el.value || "").trim();
}

function fieldFile(form, fieldName) {
  const el = form.elements.namedItem(fieldName);
  if (!el || !el.files) return null;
  return el.files[0] || null;
}

function validateApplicationForm(form) {
  const errors = {};
  const email = fieldValue(form, "email");
  const name = fieldValue(form, "name");
  const reg = fieldValue(form, "registration_number");
  const whatsapp = fieldValue(form, "whatsapp_number");
  const vp = form.querySelector('input[name="vp_position"]:checked');
  const dedication = form.querySelector('input[name="dedication"]:checked');
  const questionnaire = fieldFile(form, "questionnaire_pdf");
  const presentation = fieldFile(form, "presentation");
  const photo = fieldFile(form, "professional_photo");

  if (!email) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!name) errors.name = "Full name is required.";
  if (!reg) errors.registration_number = "Registration number is required.";
  if (!whatsapp) {
    errors.whatsapp_number = "WhatsApp number is required.";
  } else if (whatsapp.replace(/\D/g, "").length < 9) {
    errors.whatsapp_number = "Enter a valid WhatsApp number.";
  }

  if (!vp) errors.vp_position = "Select a VP position.";
  if (!dedication) errors.dedication = "Select one of the dedication options.";

  if (!questionnaire) {
    errors.questionnaire_pdf = "Upload your Application Questionnaire PDF.";
  } else {
    const pdfOk =
      questionnaire.type === "application/pdf" ||
      /\.pdf$/i.test(questionnaire.name);
    if (!pdfOk) {
      errors.questionnaire_pdf = "Questionnaire must be a PDF file.";
    } else if (questionnaire.size > CONFIG.maxQuestionnaireBytes) {
      errors.questionnaire_pdf = `PDF must be under ${formatMb(CONFIG.maxQuestionnaireBytes)} MB.`;
    }
  }

  if (presentation) {
    const pptOk =
      /\.pptx?$/i.test(presentation.name) ||
      presentation.type === "application/vnd.ms-powerpoint" ||
      presentation.type ===
        "application/vnd.openxmlformats-officedocument.presentationml.presentation";
    if (!pptOk) {
      errors.presentation = "Presentation must be a PPT or PPTX file.";
    } else if (presentation.size > CONFIG.maxPresentationBytes) {
      errors.presentation = `Presentation must be under ${formatMb(CONFIG.maxPresentationBytes)} MB.`;
    }
  }

  if (!photo) {
    errors.professional_photo = "Upload a professional photo.";
  } else {
    const imageOk =
      /^image\/(jpeg|png|webp)$/i.test(photo.type) ||
      /\.(jpe?g|png|webp)$/i.test(photo.name);
    if (!imageOk) {
      errors.professional_photo = "Photo must be JPG, PNG, or WebP.";
    } else if (photo.size > CONFIG.maxPhotoBytes) {
      errors.professional_photo = `Photo must be under ${formatMb(CONFIG.maxPhotoBytes)} MB.`;
    }
  }

  return { ok: Object.keys(errors).length === 0, errors };
}

function buildWeb3FormsPayload(form, accessKey) {
  const data = new FormData();
  data.append("access_key", accessKey);
  data.append("subject", "IGVP Application — AIESEC in Vavuniya Term 27.28");
  data.append("from_name", "IGVP Applications Site");
  data.append("replyto", fieldValue(form, "email"));

  // Structured fields for the email body
  data.append("Email", fieldValue(form, "email"));
  data.append("Name in Full", fieldValue(form, "name"));
  data.append("Registration Number", fieldValue(form, "registration_number"));
  data.append("WhatsApp Number", fieldValue(form, "whatsapp_number"));

  const vp = form.querySelector('input[name="vp_position"]:checked');
  const dedication = form.querySelector('input[name="dedication"]:checked');
  data.append("VP position", vp ? vp.value : "");
  data.append(
    "Dedication / confidence",
    dedication ? dedication.value : ""
  );
  data.append("Term", "27.28");
  data.append("Campaign", "IGVP Application - AIESEC in Vavuniya");

  // Honeypot — must stay empty for humans
  const bot = form.elements.namedItem("botcheck");
  data.append("botcheck", bot && bot.checked ? "true" : "");

  const questionnaire = fieldFile(form, "questionnaire_pdf");
  const presentation = fieldFile(form, "presentation");
  const photo = fieldFile(form, "professional_photo");

  // Best-effort file attach (multipart). Free tier may reject oversized payloads.
  if (questionnaire) {
    data.append("Questionnaire PDF", questionnaire, questionnaire.name);
  }
  if (presentation) {
    data.append("Powerpoint Presentation", presentation, presentation.name);
  }
  if (photo) {
    data.append("Professional Photo", photo, photo.name);
  }

  return data;
}

/**
 * 5. Mobile sticky Apply Now bar — after scroll, hide near footer / while pressing Apply
 */
function initMobileStickyApply() {
  const bar = document.getElementById("mobile-sticky-apply");
  const stickyBtn = document.getElementById("mobile-sticky-apply-btn");
  const footer = document.querySelector(".site-footer");
  const heroApply = document.querySelector(".hero-actions .js-application-link");
  const formSection = document.getElementById("application-form");

  if (!bar) return;

  const mq = window.matchMedia("(max-width: 767px)");
  let hideUntil = 0;
  let ticking = false;

  function isMobile() {
    return mq.matches;
  }

  function setVisible(show) {
    if (!isMobile()) {
      bar.hidden = true;
      bar.classList.remove("is-visible");
      document.body.classList.remove("has-mobile-sticky-apply");
      return;
    }

    bar.hidden = false;
    bar.classList.toggle("is-visible", show);
    document.body.classList.toggle("has-mobile-sticky-apply", show);
  }

  function updateStickyApply() {
    ticking = false;
    if (!isMobile()) {
      setVisible(false);
      return;
    }

    if (Date.now() < hideUntil) {
      setVisible(false);
      return;
    }

    const scrollY = window.scrollY || window.pageYOffset;
    const pastHero = scrollY > Math.min(window.innerHeight * 0.45, 320);

    let nearFooter = false;
    if (footer) {
      const footerTop = footer.getBoundingClientRect().top;
      nearFooter = footerTop < window.innerHeight - 48;
    }

    let heroApplyVisible = false;
    if (heroApply) {
      const rect = heroApply.getBoundingClientRect();
      heroApplyVisible = rect.bottom > 0 && rect.top < window.innerHeight * 0.85;
    }

    let formInView = false;
    if (formSection) {
      const rect = formSection.getBoundingClientRect();
      formInView = rect.top < window.innerHeight * 0.55 && rect.bottom > window.innerHeight * 0.25;
    }

    setVisible(pastHero && !nearFooter && !heroApplyVisible && !formInView);
  }

  function onScrollOrResize() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateStickyApply);
  }

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });
  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", onScrollOrResize);
  } else if (typeof mq.addListener === "function") {
    mq.addListener(onScrollOrResize);
  }

  document.querySelectorAll(".js-application-link").forEach((link) => {
    link.addEventListener("pointerdown", () => {
      hideUntil = Date.now() + 2500;
      setVisible(false);
    });
  });

  if (stickyBtn) {
    stickyBtn.addEventListener("click", () => {
      hideUntil = Date.now() + 2500;
      setVisible(false);
    });
  }

  updateStickyApply();
}

/**
 * 5b. Desktop PDF guide preview modal + guide deep-links
 */
function initPdfPreview() {
  const modal = document.getElementById("pdf-preview-modal");
  if (!modal) return;

  const openButtons = document.querySelectorAll(".js-pdf-modal-open");
  const closeTargets = modal.querySelectorAll(".js-pdf-modal-close");
  let lastFocus = null;

  function openModal() {
    if (window.matchMedia("(max-width: 767px)").matches) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("pdf-modal-open");
    const closeBtn = modal.querySelector(".pdf-modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove("pdf-modal-open");
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  openButtons.forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.preventDefault();
      openModal();
    });
  });

  closeTargets.forEach((el) => {
    el.addEventListener("click", (event) => {
      event.preventDefault();
      closeModal();
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) {
      closeModal();
    }
  });
}

/**
 * 5c. Show selected filenames in custom file upload rows
 */
function initFileUploadLabels() {
  document.querySelectorAll(".file-field").forEach((field) => {
    const input = field.querySelector(".file-input");
    const nameEl = field.querySelector(".file-upload-name");
    if (!input || !nameEl) return;

    const emptyLabel = nameEl.getAttribute("data-empty") || "No file chosen";

    const syncLabel = () => {
      const file = input.files && input.files[0];
      if (file) {
        nameEl.textContent = file.name;
        nameEl.classList.add("has-file");
      } else {
        nameEl.textContent = emptyLabel;
        nameEl.classList.remove("has-file");
      }
    };

    input.addEventListener("change", syncLabel);
    syncLabel();
  });
}

/**
 * 6. Subtle Scroll Reveal Animations using IntersectionObserver
 */
function initScrollAnimations() {
  const revealElements = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("revealed"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      root: null,
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px"
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/**
 * 7. Sticky Navbar Shadow Effect on Scroll
 */
function initStickyNavbar() {
  const navbar = document.getElementById("top-navbar");
  if (!navbar) return;

  window.addEventListener("scroll", () => {
    if (window.scrollY > 20) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  }, { passive: true });
}
