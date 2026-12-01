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
  initMobileStickyApply();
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
 * 4. Embedded Google Form Toggle + loading / empty / error fallback
 */
function initFormEmbedToggle() {
  const toggleBtn = document.getElementById("toggle-embed-form-btn");
  const formContainer = document.getElementById("embedded-form-container");
  const formIframe = document.getElementById("google-form-iframe");
  const toggleText = document.getElementById("toggle-form-text");
  const frameWrapper = document.getElementById("embedded-form-frame-wrapper");
  const loadingEl = document.getElementById("form-embed-loading");
  const fallbackEl = document.getElementById("form-embed-fallback");

  if (!toggleBtn || !formContainer || !formIframe) return;

  let loadWatchdog = null;
  let hasShownFallback = false;

  function setEmbedState(state) {
    if (!frameWrapper) return;
    frameWrapper.classList.toggle("is-loading", state === "loading");
    frameWrapper.classList.toggle("is-fallback", state === "fallback");
    if (loadingEl) loadingEl.hidden = state !== "loading";
    if (fallbackEl) fallbackEl.hidden = state !== "fallback";
  }

  function showFormFallback() {
    if (hasShownFallback) return;
    hasShownFallback = true;
    if (loadWatchdog) {
      clearTimeout(loadWatchdog);
      loadWatchdog = null;
    }
    setEmbedState("fallback");
  }

  function startFormLoadWatch() {
    hasShownFallback = false;
    setEmbedState("loading");

    if (loadWatchdog) clearTimeout(loadWatchdog);
    // Google Forms often blocks cross-origin inspection; treat long loads / blank frames as failure.
    loadWatchdog = setTimeout(() => {
      showFormFallback();
    }, 8000);
  }

  formIframe.addEventListener("load", () => {
    if (formContainer.hidden) return;

    // about:blank or empty embed URL → show fallback
    const src = formIframe.getAttribute("src") || "";
    const embedUrl = CONFIG.googleFormEmbedUrl || formIframe.dataset.src || "";
    const looksPlaceholder = /PLACEHOLDER/i.test(embedUrl) || !embedUrl || src === "about:blank";

    if (looksPlaceholder) {
      showFormFallback();
      return;
    }

    if (loadWatchdog) {
      clearTimeout(loadWatchdog);
      loadWatchdog = null;
    }
    setEmbedState("ready");
  });

  formIframe.addEventListener("error", () => {
    showFormFallback();
  });

  toggleBtn.addEventListener("click", () => {
    const isHidden = formContainer.hidden;

    if (isHidden) {
      const embedUrl = CONFIG.googleFormEmbedUrl || formIframe.dataset.src || "";
      const looksPlaceholder = /PLACEHOLDER/i.test(embedUrl) || !embedUrl;

      formContainer.hidden = false;
      toggleBtn.setAttribute("aria-expanded", "true");
      if (toggleText) toggleText.textContent = "Hide Form Preview";

      if (looksPlaceholder) {
        showFormFallback();
      } else {
        startFormLoadWatch();
        if (!formIframe.src || formIframe.src === "about:blank" || formIframe.src !== embedUrl) {
          formIframe.src = embedUrl;
        } else {
          // Already loaded previously
          if (loadWatchdog) clearTimeout(loadWatchdog);
          setEmbedState("ready");
        }
      }

      formContainer.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else {
      formContainer.hidden = true;
      toggleBtn.setAttribute("aria-expanded", "false");
      if (toggleText) toggleText.textContent = "Preview Form on Page";
      if (loadWatchdog) {
        clearTimeout(loadWatchdog);
        loadWatchdog = null;
      }
    }
  });
}

/**
 * 5. Mobile sticky Apply Now bar — after scroll, hide near footer / while pressing Apply
 */
function initMobileStickyApply() {
  const bar = document.getElementById("mobile-sticky-apply");
  const stickyBtn = document.getElementById("mobile-sticky-apply-btn");
  const footer = document.querySelector(".site-footer");
  const heroApply = document.querySelector(".hero-actions .js-application-link");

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

    // Also hide while primary hero Apply is still in view
    let heroApplyVisible = false;
    if (heroApply) {
      const rect = heroApply.getBoundingClientRect();
      heroApplyVisible = rect.bottom > 0 && rect.top < window.innerHeight * 0.85;
    }

    setVisible(pastHero && !nearFooter && !heroApplyVisible);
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

  // Temporarily hide when user engages any Apply link (including the sticky one)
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
