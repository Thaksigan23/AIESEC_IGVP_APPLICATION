/* AIESEC in Vavuniya IGVP application site interactions. */
const CONFIG = {
  applicationFormUrl: "#application-form",
  // Public-facing Web3Forms key. Rotate it in Web3Forms if it has been abused.
  web3formsAccessKey: "e989084c-b8dd-42eb-bbec-f1d70acf74c7",
  formRecipientHint: "Responses are emailed to the address used when creating the Web3Forms access key.",
  googleFormUrl: "https://docs.google.com/forms/d/1UfAOKVasAlMookQJKndl8PrJrRXgpvBYgZby5Z9xiQc/viewform",
  deadlineDate: "2026-12-11T23:59:59+05:30",
  deadlineLabel: "11 December 2026 at 23:59 (SLST / UTC+5:30)"
};
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

document.addEventListener("DOMContentLoaded", () => {
  initApplicationLinks();
  initCountdownTimer();
  initMobileNavigation();
  initApplicationForm();
  initPdfPreview();
  initMobileStickyApply();
  initScrollAnimations();
  initStickyNavbar();
});

function initApplicationLinks() {
  document.querySelectorAll(".js-application-link").forEach((link) => {
    link.href = CONFIG.applicationFormUrl;
    link.removeAttribute("target");
    link.removeAttribute("rel");
  });
  document.querySelectorAll(".js-google-form-external").forEach((link) => {
    link.href = CONFIG.googleFormUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
  const deadlineLabel = document.getElementById("deadline-label-text");
  if (deadlineLabel) deadlineLabel.textContent = CONFIG.deadlineLabel;
}

function initCountdownTimer() {
  const target = new Date(CONFIG.deadlineDate).getTime();
  const grid = document.getElementById("countdown-grid");
  const closed = document.getElementById("closed-message");
  function update() {
    if (!Number.isFinite(target)) return;
    const distance = target - Date.now();
    if (distance <= 0) {
      if (grid) grid.style.display = "none";
      if (closed) closed.hidden = false;
      document.querySelectorAll(".js-application-link").forEach((link) => {
        link.classList.add("disabled");
        link.setAttribute("aria-disabled", "true");
        link.title = "Applications are now closed";
      });
      const form = document.getElementById("igvp-application-form");
      if (form) form.querySelectorAll("input, button").forEach((el) => { el.disabled = true; });
      const label = document.querySelector("#form-submit-btn .btn-label");
      if (label) label.textContent = "Applications Closed";
      return;
    }
    const values = {
      days: Math.floor(distance / 86400000),
      hours: Math.floor((distance % 86400000) / 3600000),
      minutes: Math.floor((distance % 3600000) / 60000),
      seconds: Math.floor((distance % 60000) / 1000)
    };
    Object.entries(values).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(value).padStart(2, "0");
    });
  }
  update();
  setInterval(update, 1000);
}

function initMobileNavigation() {
  const button = document.getElementById("menu-toggle");
  const menu = document.getElementById("nav-menu");
  if (!button || !menu) return;
  function toggle(open) {
    const expanded = open === undefined ? button.getAttribute("aria-expanded") !== "true" : open;
    button.setAttribute("aria-expanded", String(expanded));
    menu.classList.toggle("open", expanded);
    document.body.style.overflow = expanded ? "hidden" : "";
  }
  button.addEventListener("click", () => toggle());
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => toggle(false)));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") toggle(false); });
  document.addEventListener("click", (event) => {
    if (menu.classList.contains("open") && !menu.contains(event.target) && !button.contains(event.target)) toggle(false);
  });
}

const DRIVE_LINK_ICON_SVG =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l1.92-1.92a5 5 0 0 0-7.07-7.07L10.7 6.24"/><path d="M14 11a5 5 0 0 0-7.54-.54L4.54 12.38a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';

function buildDriveLinkControl(input) {
  const control = document.createElement("div");
  control.className = "drive-link-control";
  const icon = document.createElement("span");
  icon.className = "drive-link-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = DRIVE_LINK_ICON_SVG;
  const chip = document.createElement("span");
  chip.className = "drive-link-chip";
  chip.textContent = "Drive link";
  control.append(icon, input, chip);
  return control;
}

// Replace the original attachment controls with simple share-link inputs. The
// browser never uploads the actual documents; Web3Forms receives only URLs.
function convertUploadFieldToDriveLink(field, config) {
  const oldInput = field.querySelector('input[type="file"]');
  if (!oldInput) return;
  const input = document.createElement("input");
  input.type = "url";
  input.id = oldInput.id;
  input.name = oldInput.name;
  input.required = config.required;
  input.autocomplete = "url";
  input.inputMode = "url";
  input.placeholder = config.placeholder;
  input.className = "drive-link-input";
  input.setAttribute("aria-describedby", `${config.errorId} ${config.hintId}`);
  const control = buildDriveLinkControl(input);
  const row = field.querySelector(".file-upload-row");
  if (row) {
    row.replaceWith(control);
  } else {
    oldInput.replaceWith(control);
  }
  const hint = field.querySelector(".field-hint");
  if (hint) {
    hint.id = config.hintId;
    hint.textContent = config.required
      ? "Required. Paste the Google Drive sharing link. Set General access to Anyone with the link — Viewer."
      : "Optional. Paste a Google Drive sharing link and set General access to Anyone with the link — Viewer. Leave blank if you are not submitting a presentation.";
  }
  const guidance = field.querySelector(".field-guidance");
  if (guidance) guidance.innerHTML = config.guidance;
  const label = field.querySelector("label");
  if (label) label.htmlFor = input.id;
  field.classList.remove("file-field");
  field.classList.add("drive-link-field");
}

function initApplicationForm() {
  const form = document.getElementById("igvp-application-form");
  if (!form) return;
  const docs = [
    {
      name: "questionnaire_pdf", errorId: "error-questionnaire_pdf", hintId: "hint-questionnaire_pdf", required: true,
      placeholder: "Drive share link · questionnaire PDF",
      guidance: 'From the <a href="#downloads-apply" class="js-guide-link">IGVP Application Guide</a>, complete the <strong>first 3 sections</strong>, then answer only the <strong>Section 4</strong> questions for the IGVP position you selected above. Upload the finished PDF to Drive and paste its share link. <strong>PDF only.</strong>'
    },
    {
      name: "presentation", errorId: "error-presentation", hintId: "hint-presentation", required: false,
      placeholder: "Optional · Drive link to your PPT/PPTX",
      guidance: "Optional: upload slides on your <strong>role-related functional work</strong> (PPT or PPTX) to Drive, then paste the share link. You will present this deck at interview."
    },
    {
      name: "professional_photo", errorId: "error-professional_photo", hintId: "hint-professional_photo", required: true,
      placeholder: "Drive share link · professional photo",
      guidance: "Upload a clear professional photo (<strong>JPG, PNG, or WebP</strong>) to Google Drive and paste its share link."
    }
  ];
  docs.forEach((doc) => {
    const field = form.querySelector(`[name="${doc.name}"]`)?.closest(".form-field");
    if (field) convertUploadFieldToDriveLink(field, doc);
  });
  const prep = document.querySelector(".app-form-prep-note");
  if (prep) prep.innerHTML = 'Submit on this page — no Google sign-in required. Fields marked <span class="req-mark">*</span> are required. Upload documents to Google Drive and paste their share links below; no files are attached to the email.';
  const docsNote = form.querySelector(".form-section-note");
  if (docsNote) docsNote.innerHTML = 'Complete the questionnaire from the <a href="#downloads-apply" class="js-guide-link">IGVP Application Guide (PDF)</a>, upload each file to Google Drive, set <strong>General access</strong> to <strong>Anyone with the link</strong> → <strong>Viewer</strong>, then paste the share links below. The presentation is optional and used at interview.';
  const fallbackNote = form.querySelector(".form-fallback-note");
  if (fallbackNote) fallbackNote.innerHTML = 'Prefer another way to apply? <a href="' + CONFIG.googleFormUrl + '" target="_blank" rel="noopener noreferrer" class="js-google-form-external">Open the Google Form backup (new tab)</a>.';

  const submitBtn = document.getElementById("form-submit-btn");
  const statusEl = document.getElementById("form-status");
  const successPanel = document.getElementById("form-success-panel");
  const btnLabel = submitBtn?.querySelector(".btn-label");
  const btnLoading = submitBtn?.querySelector(".btn-loading");
  let isSubmitting = false;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    clearFormErrors(form);
    setFormStatus(statusEl, "", null);
    const validation = validateApplicationForm(form);
    if (!validation.ok) {
      showFieldErrors(form, validation.errors);
      setFormStatus(statusEl, "Please fix the highlighted fields and try again.", "error");
      form.querySelector(".is-invalid, .form-fieldset.is-invalid")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const accessKey = (CONFIG.web3formsAccessKey || "").trim();
    if (!accessKey || accessKey === "YOUR_WEB3FORMS_ACCESS_KEY") {
      setFormStatus(statusEl, "Email delivery is not configured. Please use the Google Form fallback.", "error");
      return;
    }
    isSubmitting = true;
    setSubmittingUI(true, submitBtn, btnLabel, btnLoading);
    setFormStatus(statusEl, "Sending your application…", "loading");
    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, { method: "POST", body: buildWeb3FormsPayload(form, accessKey) });
      let result = null;
      try { result = await response.json(); } catch (_) { /* empty or invalid response */ }
      if (!response.ok || !result || result.success !== true) {
        const reason = (result && (result.message || result.error)) || `Submission failed (${response.status}).`;
        throw new Error(`${reason} Please check the sharing permissions on your Drive links and try again.`);
      }
      form.hidden = true;
      if (successPanel) successPanel.hidden = false;
      setFormStatus(statusEl, "", null);
      successPanel?.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (error) {
      setFormStatus(statusEl, error?.message || "Something went wrong while sending. Please try again or use the Google Form fallback.", "error");
    } finally {
      isSubmitting = false;
      setSubmittingUI(false, submitBtn, btnLabel, btnLoading);
    }
  });
}

function validateDriveLink(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return url.protocol === "https:" && (host === "drive.google.com" || host === "docs.google.com") && url.pathname.length > 1;
  } catch (_) {
    return false;
  }
}

function validateApplicationForm(form) {
  const errors = {};
  const get = (name) => (form.elements.namedItem(name)?.value || "").trim();
  const email = get("email");
  const whatsapp = get("whatsapp_number");
  if (!email) errors.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
  if (!get("name")) errors.name = "Full name is required.";
  if (!get("registration_number")) errors.registration_number = "Registration number is required.";
  if (!whatsapp) errors.whatsapp_number = "WhatsApp number is required.";
  else if (whatsapp.replace(/\D/g, "").length < 9) errors.whatsapp_number = "Enter a valid WhatsApp number.";
  if (!form.querySelector('input[name="vp_position"]:checked')) errors.vp_position = "Select a VP position.";
  if (!form.querySelector('input[name="dedication"]:checked')) errors.dedication = "Select one of the dedication options.";

  [
    ["questionnaire_pdf", true, "questionnaire_pdf"],
    ["presentation", false, "presentation"],
    ["professional_photo", true, "professional_photo"]
  ].forEach(([name, required, key]) => {
    const value = get(name);
    if (required && !value) errors[key] = "Paste the Google Drive sharing link for this document.";
    else if (value && !validateDriveLink(value)) errors[key] = "Enter a valid HTTPS Google Drive sharing link.";
  });
  return { ok: Object.keys(errors).length === 0, errors };
}

function buildWeb3FormsPayload(form, accessKey) {
  const data = new FormData();
  const get = (name) => (form.elements.namedItem(name)?.value || "").trim();
  data.append("access_key", accessKey);
  data.append("subject", "IGVP Application — AIESEC in Vavuniya Term 27.28");
  data.append("from_name", "IGVP Applications Site");
  data.append("replyto", get("email"));
  data.append("Email", get("email"));
  data.append("Name in Full", get("name"));
  data.append("Registration Number", get("registration_number"));
  data.append("WhatsApp Number", get("whatsapp_number"));
  data.append("VP position", form.querySelector('input[name="vp_position"]:checked')?.value || "");
  data.append("Dedication / confidence", form.querySelector('input[name="dedication"]:checked')?.value || "");
  data.append("Questionnaire PDF Drive link", get("questionnaire_pdf"));
  data.append("Presentation Drive link (optional)", get("presentation") || "Not provided");
  data.append("Professional Photo Drive link", get("professional_photo"));
  data.append("Drive sharing requirement", "Applicants were instructed to set General access to Anyone with the link — Viewer.");
  data.append("Term", "27.28");
  data.append("Campaign", "IGVP Application - AIESEC in Vavuniya");
  const bot = form.elements.namedItem("botcheck");
  data.append("botcheck", bot && bot.checked ? "true" : "");
  return data;
}

function setSubmittingUI(busy, button, label, loading) {
  if (!button) return;
  button.disabled = busy;
  if (label) label.hidden = busy;
  if (loading) loading.hidden = !busy;
}
function setFormStatus(element, message, type) {
  if (!element) return;
  element.hidden = !message;
  element.textContent = message;
  element.classList.remove("is-loading", "is-error", "is-success");
  if (type) element.classList.add(`is-${type}`);
}
function clearFormErrors(form) {
  form.querySelectorAll(".field-error").forEach((el) => { el.hidden = true; el.textContent = ""; });
  form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
}
function showFieldErrors(form, errors) {
  Object.entries(errors).forEach(([key, message]) => {
    const error = form.querySelector(`#error-${key}`);
    if (error) { error.textContent = message; error.hidden = false; }
    if (key === "vp_position" || key === "dedication") error?.closest("fieldset")?.classList.add("is-invalid");
    else form.querySelector(`[name="${key}"]`)?.classList.add("is-invalid");
  });
}

function initPdfPreview() {
  const modal = document.getElementById("pdf-preview-modal");
  if (!modal) return;
  let lastFocus;
  const close = () => {
    modal.hidden = true;
    document.body.classList.remove("pdf-modal-open");
    lastFocus?.focus?.();
  };
  document.querySelectorAll(".js-pdf-modal-open").forEach((button) => button.addEventListener("click", (event) => {
    event.preventDefault();
    if (window.matchMedia("(max-width: 767px)").matches) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("pdf-modal-open");
    modal.querySelector(".pdf-modal-close")?.focus();
  }));
  modal.querySelectorAll(".js-pdf-modal-close").forEach((el) => el.addEventListener("click", (event) => { event.preventDefault(); close(); }));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !modal.hidden) close(); });
}

function initMobileStickyApply() {
  const bar = document.getElementById("mobile-sticky-apply");
  if (!bar) return;
  const footer = document.querySelector(".site-footer");
  const heroApply = document.querySelector(".hero-actions .js-application-link");
  const formSection = document.getElementById("application-form");
  const media = window.matchMedia("(max-width: 767px)");
  let hideUntil = 0;
  let scheduled = false;
  function update() {
    scheduled = false;
    const mobile = media.matches;
    const heroRect = heroApply?.getBoundingClientRect();
    const formRect = formSection?.getBoundingClientRect();
    const footerTop = footer?.getBoundingClientRect().top ?? Infinity;
    const show = mobile && Date.now() >= hideUntil && window.scrollY > Math.min(window.innerHeight * 0.45, 320) && footerTop >= window.innerHeight - 48 && !(heroRect && heroRect.bottom > 0 && heroRect.top < window.innerHeight * 0.85) && !(formRect && formRect.top < window.innerHeight * 0.55 && formRect.bottom > window.innerHeight * 0.25);
    bar.hidden = !mobile;
    bar.classList.toggle("is-visible", show);
    document.body.classList.toggle("has-mobile-sticky-apply", show);
  }
  const schedule = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  media.addEventListener?.("change", schedule);
  document.querySelectorAll(".js-application-link").forEach((link) => link.addEventListener("pointerdown", () => { hideUntil = Date.now() + 2500; update(); }));
  update();
}

function initScrollAnimations() {
  const elements = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { elements.forEach((el) => el.classList.add("revealed")); return; }
  const observer = new IntersectionObserver((entries, obs) => entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add("revealed"); obs.unobserve(entry.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  elements.forEach((el) => observer.observe(el));
}
function initStickyNavbar() {
  const navbar = document.getElementById("top-navbar");
  if (!navbar) return;
  window.addEventListener("scroll", () => navbar.classList.toggle("scrolled", window.scrollY > 20), { passive: true });
}
