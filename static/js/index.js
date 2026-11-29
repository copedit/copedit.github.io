(() => {
  "use strict";
  const config = window.COPEDIT_CONFIG || {};
  const analysisTabs = document.querySelector(".analysis-tabs");
  if (analysisTabs) {
    const tabs = [...analysisTabs.querySelectorAll('[role="tab"]')];
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
    const selectAnalysis = index => {
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[i].setAttribute("aria-hidden", String(!selected));
        panels[i].inert = !selected;
        panels[i].tabIndex = selected ? 0 : -1;
      });
    };
    tabs.forEach((tab, index) => {
      panels[index].setAttribute("role", "tabpanel");
      panels[index].setAttribute("aria-labelledby", tab.id);
      tab.addEventListener("click", () => selectAnalysis(index));
      tab.addEventListener("keydown", event => {
        let next;
        if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;
        else return;
        event.preventDefault();
        selectAnalysis(next);
        tabs[next].focus();
      });
    });
    selectAnalysis(0);
    analysisTabs.nextElementSibling.classList.add("is-tabbed");
    analysisTabs.hidden = false;
  }
  const researchDropdown = document.querySelector(".research-dropdown");
  if (researchDropdown) {
    const researchToggle = researchDropdown.querySelector("summary");
    document.addEventListener("click", event => {
      if (!researchDropdown.contains(event.target) || event.target.closest(".research-menu a")) researchDropdown.open = false;
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && researchDropdown.open) {
        const restoreFocus = researchDropdown.contains(document.activeElement);
        researchDropdown.open = false;
        if (restoreFocus) researchToggle.focus();
      }
    });
    researchDropdown.addEventListener("focusout", event => {
      if (!researchDropdown.contains(event.relatedTarget)) researchDropdown.open = false;
    });
  }
  Object.entries(config.links || {}).forEach(([key, url]) => { const link = document.getElementById(`${key}-link`); if (link && url) link.href = url; });
  const dialog = document.getElementById("figure-lightbox");
  const dialogImage = dialog.querySelector("img");
  let figureTrigger;
  const closeLightbox = () => dialog.close();
  dialog.querySelector("button").addEventListener("click", closeLightbox);
  dialog.addEventListener("click", event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeLightbox(); } });
  dialog.addEventListener("close", () => { document.body.classList.remove("lightbox-open"); figureTrigger?.focus({preventScroll:true}); });
  function openFigure(button, img, caption) {
    figureTrigger = button;
    dialogImage.src = img.src;
    dialogImage.alt = img.alt;
    dialog.querySelector(".lightbox-caption").textContent = caption;
    dialog.showModal();
    document.body.classList.add("lightbox-open");
  }
  document.querySelectorAll("[data-image]").forEach(slot => {
    const path = config.images?.[slot.dataset.image];
    if (!path) return;
    const caption = slot.closest("figure")?.querySelector("figcaption")?.textContent || slot.querySelector(".placeholder-title").textContent;
    const img = new Image();
    img.alt = caption; img.decoding = "async";
    img.addEventListener("load", () => {
      const button = document.createElement("button");
      button.className = "figure-open"; button.type = "button";
      button.setAttribute("aria-label", `Enlarge figure: ${caption}`);
      button.addEventListener("click", () => openFigure(button, img, caption));
      button.append(img); slot.replaceChildren(button); slot.classList.add("has-media");
    }, {once:true});
    img.addEventListener("error", () => {slot.classList.add("load-error"); slot.querySelector(".media-placeholder span:last-child").textContent = "Figure could not be loaded";}, {once:true});
    img.src = path;
  });
  const bibtex = (config.bibtex || "").trim();
  const copy = document.getElementById("copy-bibtex");
  const bibtexCode = document.getElementById("bibtex-code");
  bibtexCode.textContent = bibtex;
  if (bibtex) {
    copy.hidden = false; bibtexCode.parentElement.setAttribute("aria-label", "BibTeX citation");
    copy.addEventListener("click", async () => {
      const status = document.getElementById("copy-status");
      try { await navigator.clipboard.writeText(bibtex); copy.textContent = "Copied"; status.textContent = "Citation copied."; setTimeout(() => {copy.textContent = "Copy";}, 1800); }
      catch { const range = document.createRange(); range.selectNodeContents(bibtexCode); const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range); copy.textContent = "Text selected"; status.textContent = "Press Control C or Command C to copy the selected citation."; }
    });
  }
  const back = document.querySelector(".back-to-top");
  const updateTop = () => {back.hidden = window.scrollY < 650;};
  window.addEventListener("scroll", updateTop, {passive:true}); updateTop();
  if ("IntersectionObserver" in window) {
    const links = [...document.querySelectorAll('.nav-links > a[href^="#"]')];
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {if (entry.isIntersecting) links.forEach(link => {if (link.hash === `#${entry.target.id}`) link.setAttribute("aria-current", "location"); else link.removeAttribute("aria-current");});});
    }, {rootMargin:"-18% 0px -55% 0px", threshold:0});
    document.querySelectorAll("main section[id]").forEach(section => observer.observe(section));
  }
})();
