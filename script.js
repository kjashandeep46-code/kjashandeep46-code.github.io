(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // Configuration — GitHub Pages compatible static form endpoint
  // ---------------------------------------------------------------------------
  // Uses FormSubmit (https://formsubmit.co) to deliver leads directly to
  // Kjashandeep46@gmail.com with zero backend server required.
  // NOTE: On the first live submission from your GitHub Pages domain,
  // FormSubmit will email Kjashandeep46@gmail.com a one-click activation link.
  // You can also swap this URL for a Formspree or Web3Forms endpoint anytime.
  const FORM_ENDPOINT = "https://formsubmit.co/ajax/Kjashandeep46@gmail.com";
  const FALLBACK_EMAIL = "Fleetflow72330@gmail.com";

  document.documentElement.classList.add("js-enabled");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------------------------------------------------------------------
  // Scroll-reveal observer (Chapters, Steps, Stats, Contact)
  // ---------------------------------------------------------------------------
  const revealNodes = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -80px 0px", threshold: 0.05 }
    );
    revealNodes.forEach((el) => observer.observe(el));
  } else {
    revealNodes.forEach((el) => el.classList.add("is-visible"));
  }

  // ---------------------------------------------------------------------------
  // Hero scroll parallax + mouse spring tilt
  // ---------------------------------------------------------------------------
  const hero = document.getElementById("hero");
  const heroFade = document.getElementById("hero-fade");
  const heroFrame = document.getElementById("hero-parallax-frame");
  const heroImg = document.getElementById("hero-parallax-img");

  if (hero && heroFade && heroFrame && heroImg && !prefersReducedMotion) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const tickSpring = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      heroFrame.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;

      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        rafId = requestAnimationFrame(tickSpring);
      } else {
        rafId = null;
      }
    };

    hero.addEventListener("mousemove", (e) => {
      const rect = hero.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 20;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
      if (!rafId) rafId = requestAnimationFrame(tickSpring);
    });

    hero.addEventListener("mouseleave", () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = requestAnimationFrame(tickSpring);
    });

    const updateScrollParallax = () => {
      const rect = hero.getBoundingClientRect();
      const total = Math.max(rect.height, 1);
      const progress = Math.min(Math.max(-rect.top / total, 0), 1);

      const yPct = progress * 18;
      heroImg.style.transform = `scale(1.1) translateY(${yPct.toFixed(2)}%)`;

      const opacity = Math.max(0, 1 - progress / 0.85);
      heroFade.style.opacity = opacity.toFixed(3);
    };

    window.addEventListener("scroll", updateScrollParallax, { passive: true });
    window.addEventListener("resize", updateScrollParallax, { passive: true });
    updateScrollParallax();
  }

  // ---------------------------------------------------------------------------
  // Back to top
  // ---------------------------------------------------------------------------
  const backToTopBtn = document.getElementById("back-to-top-btn");
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  // ---------------------------------------------------------------------------
  // Lead Modal
  // ---------------------------------------------------------------------------
  const modal = document.getElementById("lead-modal");
  const leadForm = document.getElementById("lead-form");
  const leadSuccess = document.getElementById("lead-success");
  const leadError = document.getElementById("lead-error");
  const leadSubmitBtn = document.getElementById("lead-submit-btn");
  const leadErrorMailto = document.getElementById("lead-error-mailto-link");

  if (!modal || !leadForm) return;

  let lastFocusedEl = null;

  const setModalView = (view) => {
    leadForm.hidden = view !== "form";
    leadSuccess.hidden = view !== "sent";
    leadError.hidden = view !== "error";
  };

  const openModal = () => {
    lastFocusedEl = document.activeElement;
    setModalView("form");
    leadSubmitBtn.disabled = false;
    leadSubmitBtn.textContent = "Request Dispatch";
    modal.hidden = false;
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => {
      modal.classList.add("is-open");
      const firstInput = document.getElementById("lead-name");
      if (firstInput) firstInput.focus();
    });
  };

  const closeModal = () => {
    modal.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    window.setTimeout(() => {
      modal.hidden = true;
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    }, 280);
  };

  document.querySelectorAll("[data-open-modal]").forEach((btn) => {
    btn.addEventListener("click", openModal);
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", closeModal);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) {
      closeModal();
    }
  });

  leadForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fd = new FormData(leadForm);
    const botField = String(fd.get("bot-field") || "").trim();
    const name = String(fd.get("name") || "").trim();
    const phone = String(fd.get("phone") || "").trim();
    const mc = String(fd.get("mc") || "").trim();
    const equipment = String(fd.get("equipment") || "Dry Van").trim();
    const message = String(fd.get("message") || "").trim();

    if (!name || !phone) return;

    // Honeypot: silently succeed for bots
    if (botField) {
      setModalView("sent");
      leadForm.reset();
      return;
    }

    // Prepare mailto fallback link with pre-filled details in case network fails
    if (leadErrorMailto) {
      const subject = encodeURIComponent(`New dispatch lead — ${name}`);
      const body = encodeURIComponent(
        `Name: ${name}\nPhone: ${phone}\nMC/DOT: ${mc}\nEquipment: ${equipment}\nLanes / notes:\n${message}`
      );
      leadErrorMailto.href = `mailto:${FALLBACK_EMAIL}?subject=${subject}&body=${body}`;
    }

    leadSubmitBtn.disabled = true;
    leadSubmitBtn.textContent = "Sending…";

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name,
          phone,
          mc,
          equipment,
          message,
          _subject: `New dispatch lead — ${name}`,
          _template: "table",
          _captcha: "false",
          _honey: botField,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || (data && data.success === "false")) {
        throw new Error("Submit failed");
      }

      setModalView("sent");
      leadForm.reset();
    } catch {
      setModalView("error");
    } finally {
      leadSubmitBtn.disabled = false;
      leadSubmitBtn.textContent = "Request Dispatch";
    }
  });
})();
