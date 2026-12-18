(() => {
  const STORAGE_KEY = "clink-maquette-theme";
  const root = document.documentElement;

  function applyTheme(theme) {
    root.dataset.theme = theme;
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      const dark = theme === "dark";
      button.setAttribute(
        "aria-label",
        dark ? "Passer en thème clair" : "Passer en thème sombre",
      );
      const icon = button.querySelector("[data-theme-icon] use");
      if (icon) icon.setAttribute("href", dark ? "#i-sun" : "#i-moon");
    });
  }

  let stored = null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    stored = null;
  }
  const prefersDark =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(stored ?? (prefersDark ? "dark" : "light"));

  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* stockage indisponible : le thème reste pour la session */
      }
    });
  });

  const shell = document.getElementById("appShell");
  const openButton = document.querySelector("[data-nav-open]");
  const closeButtons = document.querySelectorAll("[data-nav-close]");

  function setNavOpen(open) {
    if (!shell) return;
    shell.classList.toggle("is-nav-open", open);
    openButton?.setAttribute("aria-expanded", String(open));
  }

  openButton?.addEventListener("click", () => setNavOpen(true));
  closeButtons.forEach((button) => {
    button.addEventListener("click", () => setNavOpen(false));
  });
  document.querySelectorAll(".sidebar a").forEach((link) => {
    link.addEventListener("click", () => setNavOpen(false));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setNavOpen(false);
  });

  document.querySelectorAll("[data-like]").forEach((button) => {
    button.addEventListener("click", () => {
      const pressed = button.getAttribute("aria-pressed") === "true";
      const count = button.querySelector("[data-like-count]");
      const value = Number.parseInt(count?.textContent ?? "0", 10);
      button.setAttribute("aria-pressed", String(!pressed));
      if (count) count.textContent = String(Math.max(0, value + (pressed ? -1 : 1)));
    });
  });

  document.querySelectorAll("[data-gallery]").forEach((gallery) => {
    const slides = Array.from(gallery.querySelectorAll(".media-slide"));
    if (slides.length < 2) return;
    const counter = gallery.querySelector("[data-gallery-counter]");
    let index = 0;

    function show(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.hidden = i !== index;
      });
      if (counter) counter.textContent = `${index + 1} / ${slides.length}`;
    }

    gallery.querySelector("[data-gallery-prev]")?.addEventListener("click", (event) => {
      event.preventDefault();
      show(index - 1);
    });
    gallery.querySelector("[data-gallery-next]")?.addEventListener("click", (event) => {
      event.preventDefault();
      show(index + 1);
    });
  });
})();
