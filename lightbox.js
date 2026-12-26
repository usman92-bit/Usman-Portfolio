(() => {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const closeBtn = document.getElementById("lightbox-close");
  const triggers = document.querySelectorAll("[data-full-src]");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    reveals.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min(index * 45, 220)}ms`;
      observer.observe(el);
    });
  }

  if (!prefersReducedMotion) {
    let rafId = null;
    window.addEventListener("pointermove", (e) => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth) * 100;
        const y = (e.clientY / window.innerHeight) * 100;
        document.documentElement.style.setProperty("--pointer-x", `${x.toFixed(1)}%`);
        document.documentElement.style.setProperty("--pointer-y", `${y.toFixed(1)}%`);
        rafId = null;
      });
    }, { passive: true });
  }

  if (!lightbox || !lightboxImg || !lightboxCaption || !closeBtn || !triggers.length) {
    return;
  }

  let lastFocused = null;

  function openLightbox(trigger) {
    const src = trigger.getAttribute("data-full-src");
    const caption = trigger.getAttribute("data-caption") || "";
    const card = trigger.closest(".project-card");
    const cardImg = card ? card.querySelector(".card-thumb img") : null;

    if (!src) return;

    lastFocused = trigger;
    lightboxImg.src = src;
    lightboxImg.alt = cardImg ? cardImg.alt : caption;
    lightboxCaption.textContent = caption;

    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    lightboxImg.src = "";
    lightboxImg.alt = "";

    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
    lastFocused = null;
  }

  triggers.forEach((el) => {
    el.addEventListener("click", () => openLightbox(el));
  });

  closeBtn.addEventListener("click", closeLightbox);

  lightbox.addEventListener("click", (event) => {
    if (event.target && event.target.dataset.close === "true") {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) {
      closeLightbox();
    }
  });
})();