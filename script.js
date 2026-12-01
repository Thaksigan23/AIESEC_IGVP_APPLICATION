/**
 * ===================================================================
 * AIESEC in Vavuniya - Initiative Group VP Elections Landing Website
 * 
 * CENTRAL CONFIGURATION
 * Edit the values below to customize the form link, deadline, and contacts.
 * ===================================================================
 */
const CONFIG = {
  // 1. APPLICATION FORM LINK (e.g. Google Form, Typeform, etc.)
  // Change this URL to your real Google Form URL. All apply buttons will automatically update.
  applicationFormUrl: "https://forms.google.com",

  // 2. EMBEDDED GOOGLE FORM LINK (Optional iframe preview)
  // To get this: In Google Forms, click 'Send' -> '< >' embed icon -> copy the src URL
  googleFormEmbedUrl: "https://docs.google.com/forms/d/e/1FAIpQLSe-PLACEHOLDER/viewform?embedded=true",

  // 3. APPLICATION DEADLINE (Sri Lanka Standard Time: UTC+5:30)
  // Format: YYYY-MM-DDTHH:mm:ss+05:30
  // Example below: 11th December 2026, 23:59:59 Sri Lanka time
  deadlineDate: "2026-12-11T23:59:59+05:30",

  // 4. DISPLAY LABEL FOR DEADLINE
  deadlineLabel: "11 December 2026 at 23:59 (SLST / UTC+5:30)",

  // 5. CONTACT DETAILS
  contactEmail: "aiesec.vavuniya@aiesec.net",
  contactPhone: "+94771234567",
  contactPhoneDisplay: "+94 77 123 4567"
};

/* ===================================================================
   INITIALIZATION
   =================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initApplicationLinks();
  initCountdownTimer();
  initMobileNavigation();
  initFormEmbedToggle();
  initScrollAnimations();
  initStickyNavbar();
});

/**
 * 1. Automatically sync all application buttons with CONFIG.applicationFormUrl
 */
function initApplicationLinks() {
  const applyLinks = document.querySelectorAll(".js-application-link");
  applyLinks.forEach((link) => {
    link.href = CONFIG.applicationFormUrl;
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
      // Deadline has passed
      if (countdownGrid) countdownGrid.style.display = "none";
      if (closedMessage) closedMessage.hidden = false;

      // Update apply buttons to indicate closed status
      const applyButtons = document.querySelectorAll(".js-application-link");
      applyButtons.forEach((btn) => {
        btn.classList.add("disabled");
        btn.setAttribute("aria-disabled", "true");
        btn.setAttribute("title", "Applications are now closed");
      });
      return;
    }

    // Calculations for days, hours, minutes, and seconds
    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    if (daysEl) daysEl.textContent = String(days).padStart(2, "0");
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, "0");
    if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, "0");
    if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, "0");
  }

  updateCountdown();
  const timerInterval = setInterval(updateCountdown, 1000);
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

  // Close menu when clicking on any link
  navLinks.forEach((link) => {
    link.addEventListener("click", () => toggleMenu(false));
  });

  // Close menu on pressing Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navMenu.classList.contains("open")) {
      toggleMenu(false);
    }
  });

  // Close menu on clicking outside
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
 * 4. Embedded Google Form Toggle (Optional on-page preview)
 */
function initFormEmbedToggle() {
  const toggleBtn = document.getElementById("toggle-embed-form-btn");
  const formContainer = document.getElementById("embedded-form-container");
  const formIframe = document.getElementById("google-form-iframe");
  const toggleText = document.getElementById("toggle-form-text");

  if (!toggleBtn || !formContainer || !formIframe) return;

  toggleBtn.addEventListener("click", () => {
    const isHidden = formContainer.hidden;

    if (isHidden) {
      // Lazy load iframe on first open
      if (!formIframe.src || formIframe.src === "about:blank") {
        formIframe.src = CONFIG.googleFormEmbedUrl || formIframe.dataset.src;
      }
      formContainer.hidden = false;
      toggleBtn.setAttribute("aria-expanded", "true");
      if (toggleText) toggleText.textContent = "Hide Form Preview";
      formContainer.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else {
      formContainer.hidden = true;
      toggleBtn.setAttribute("aria-expanded", "false");
      if (toggleText) toggleText.textContent = "Preview Form on Page";
    }
  });
}

/**
 * 6. Subtle Scroll Reveal Animations using IntersectionObserver
 */
function initScrollAnimations() {
  const revealElements = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    // Fallback if browser doesn't support IntersectionObserver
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
