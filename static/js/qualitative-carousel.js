/* Manual qualitative-result carousel, with CardioFAD-style side controls. */
(() => {
  "use strict";
  const carousel = document.getElementById("qualitative-carousel");
  if (!carousel) return;
  const slides = [...carousel.querySelectorAll(".qualitative-slide")];
  const dots = [...carousel.querySelectorAll(".carousel-dot")];
  const previous = carousel.querySelector(".carousel-prev");
  const next = carousel.querySelector(".carousel-next");
  const track = carousel.querySelector(".qualitative-track");
  const status = carousel.querySelector(".carousel-status");
  if (!slides.length || !track || !previous || !next) return;

  let current = Math.max(0, slides.findIndex(slide => !slide.hidden));
  let animation;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  carousel.tabIndex = 0;

  function show(index, direction = 1, announce = true) {
    const target = (index + slides.length) % slides.length;
    const changed = target !== current;
    const moveFocus = changed && slides[current].contains(document.activeElement);
    animation?.cancel();
    current = target;
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === current;
      slide.hidden = !active;
      slide.inert = !active;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("role", "group");
      slide.setAttribute("aria-roledescription", "slide");
      slide.setAttribute("aria-label", `${slideIndex + 1} of ${slides.length}: ${slide.dataset.dataset || "Qualitative results"}`);
      slide.setAttribute("aria-hidden", String(!active));
    });
    dots.forEach((dot, dotIndex) => {
      if (dotIndex === current) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    if (announce && status) {
      status.textContent = `${current + 1} of ${slides.length}: ${slides[current].dataset.dataset || "Qualitative results"}`;
    }
    if (moveFocus) (slides[current].querySelector(".figure-open") || carousel).focus({ preventScroll: true });
    if (changed && !reducedMotion.matches && slides[current].animate) {
      animation = slides[current].animate(
        [{ transform: `translateX(${direction * 36}px)`, opacity: 0.35 }, { transform: "translateX(0)", opacity: 1 }],
        { duration: 240, easing: "cubic-bezier(.22,.61,.36,1)" }
      );
    }
  }

  previous.addEventListener("click", () => show(current - 1, -1));
  next.addEventListener("click", () => show(current + 1, 1));
  dots.forEach((dot, index) => dot.addEventListener("click", () => show(index, index < current ? -1 : 1)));
  carousel.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest("input, textarea, select, [contenteditable='true']")) return;
    if (event.key === "ArrowLeft") { event.preventDefault(); show(current - 1, -1); }
    else if (event.key === "ArrowRight") { event.preventDefault(); show(current + 1, 1); }
    else if (event.key === "Home") { event.preventDefault(); show(0, -1); }
    else if (event.key === "End") { event.preventDefault(); show(slides.length - 1, 1); }
  });

  // A horizontal touch gesture changes slides; ordinary taps still open the lightbox.
  let touchStart;
  let suppressClickUntil = 0;
  track.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || !["touch", "pen"].includes(event.pointerType)) return;
    touchStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
    suppressClickUntil = 0;
  }, { passive: true });
  window.addEventListener("pointerup", event => {
    if (!touchStart || event.pointerId !== touchStart.id) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      suppressClickUntil = Date.now() + 600;
      show(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }
  }, { passive: true });
  window.addEventListener("pointercancel", () => { touchStart = null; }, { passive: true });
  track.addEventListener("click", event => {
    if (Date.now() < suppressClickUntil && event.detail !== 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  reducedMotion.addEventListener("change", () => { if (reducedMotion.matches) animation?.cancel(); });
  show(current, 1, false);
})();
