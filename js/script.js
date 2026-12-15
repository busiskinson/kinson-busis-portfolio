// Kinson Busis portfolio interactions (vanilla JavaScript)
// Adding the "js" class enables the scroll-animation styles. Without JavaScript, all content stays visible.
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  const navItems = [...document.querySelectorAll(".nav-link")];
  const progress = document.querySelector(".scroll-progress");
  const toast = document.getElementById("toast");
  const stage = document.getElementById("stage");
  const cue = document.querySelector(".cue");
  const workSection = document.getElementById("projects");

  /* ---------- Splash intro: hold scrolling at the top until the hero has revealed ---------- */
  const splash = document.querySelector(".splash");
  let introDone = !splash || reducedMotion || getComputedStyle(splash).display === "none";
  if (!introDone && location.hash) {
    // Deep links skip the intro so the visitor lands where they asked.
    splash.style.display = "none";
    root.style.setProperty("--intro", "0s");
    introDone = true;
  }
  if (!introDone) {
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    root.classList.add("lock");
    const block = (event) => event.preventDefault();
    const keys = (event) => {
      if ([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) event.preventDefault();
    };
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", keys);
    window.setTimeout(() => {
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", keys);
      root.classList.remove("lock");
      introDone = true;
      slide();
    }, 3300); // splash out (2.8s) + hero reveal start
  }

  /* ---------- Mobile navigation ---------- */
  function closeMenu() {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
  }
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    navLinks.classList.toggle("open", !isOpen);
  });
  navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(); });
  document.addEventListener("click", (event) => {
    if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });

  /* ---------- Hero → About slide, driven by scroll position through the pinned stage ---------- */
  const slideMQ = window.matchMedia("(min-width: 861px) and (prefers-reduced-motion: no-preference)");
  const hero = stage.querySelector(".hero");
  const photo = stage.querySelector(".photo");

  function measure() {
    stage.classList.toggle("static", !slideMQ.matches);
    if (!slideMQ.matches) return;
    const gap = parseFloat(getComputedStyle(hero).columnGap) || 64;
    const col = (hero.clientWidth - gap) / 2 + gap; // one column + the gap
    // the portrait glides from the centre of the right column to the centre of the left column
    stage.style.setProperty("--move", `${-col}px`);
    // About starts just right of the portrait and settles in the right column, riding in behind it
    stage.style.setProperty("--a0", `${photo.offsetWidth * 0.6}px`);
    stage.style.setProperty("--a1", "0px");
    slide();
  }
  function slide() {
    stage.classList.toggle("slid", introDone && slideMQ.matches && window.scrollY > 40);
  }
  window.addEventListener("resize", measure);
  slideMQ.addEventListener("change", measure);
  measure();

  /* ---------- Scroll-linked: header state, progress bar, slide, cue ---------- */
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    const max = root.scrollHeight - window.innerHeight;
    header.classList.toggle("is-scrolled", y > 24);
    if (progress) progress.style.setProperty("--progress", max > 0 ? (y / max).toFixed(4) : 0);
    slide();
    if (cue) {
      const slid = stage.classList.contains("slid");
      cue.href = slid ? "#projects" : "#about";
      cue.setAttribute("aria-label", slid ? "Scroll to my work" : "Scroll to About");
      cue.classList.toggle("gone", workSection.getBoundingClientRect().top < window.innerHeight * 0.85);
    }
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Active nav link for the section on screen ---------- */
  if ("IntersectionObserver" in window) {
    const targets = [document.getElementById("home"), ...document.querySelectorAll("main > section[id]")];
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        let id = entry.target.id;
        if (id === "home" && stage.classList.contains("slid")) id = "about";
        navItems.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    targets.forEach((el) => el && sectionObserver.observe(el));
    // the stage swaps Home/About without leaving the viewport, so follow the slide too
    new MutationObserver(() => {
      if (stage.getBoundingClientRect().bottom < window.innerHeight * 0.5) return;
      const id = stage.classList.contains("slid") ? "about" : "home";
      navItems.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${id}`));
    }).observe(stage, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---------- Scroll reveal + stagger scale ---------- */
  const revealEls = [...document.querySelectorAll("[data-reveal]")];
  const staggerGroups = [...document.querySelectorAll("[data-stagger]")];
  staggerGroups.forEach((group) => {
    [...group.children].forEach((child, index) => child.style.setProperty("--i", index));
  });
  const markDone = (group) => window.setTimeout(() => group.classList.add("is-done"), group.children.length * 90 + 900);

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    staggerGroups.forEach((group) => group.classList.add("is-visible", "is-done"));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        if (entry.target.hasAttribute("data-stagger")) markDone(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -12% 0px" }); // tiny threshold so very tall grids still trigger on small screens
    [...revealEls, ...staggerGroups].forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Pointer shine on glass cards ---------- */
  if (finePointer) {
    document.querySelectorAll(".skill-card, .project-card, .timeline-item").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      });
    });
  }

  /* ---------- Cursor glow trail: each dot eases toward the one ahead, so the tail lags and fades ---------- */
  if (finePointer && !reducedMotion) {
    const COUNT = 18, dots = [], pos = [];
    let mx = -100, my = -100;
    for (let i = 0; i < COUNT; i++) {
      const dot = document.createElement("div");
      dot.className = "trail";
      dot.setAttribute("aria-hidden", "true");
      const size = 18 - i * 0.6;
      dot.style.width = dot.style.height = `${size}px`;
      dot.style.setProperty("--o", ((1 - i / COUNT) * 0.5).toFixed(3));
      document.body.append(dot);
      dots.push([dot, size / 2]);
      pos.push({ x: mx, y: my });
    }
    window.addEventListener("pointermove", (event) => {
      mx = event.clientX; my = event.clientY;
      document.body.classList.add("pointer-on");
    }, { passive: true });
    document.addEventListener("pointerleave", () => document.body.classList.remove("pointer-on"));
    (function loop() {
      let x = mx, y = my;
      pos.forEach((p, i) => {
        const k = i ? 0.5 : 0.16;
        p.x += (x - p.x) * k; p.y += (y - p.y) * k;
        // cap the gap to the dot ahead so fast moves don't stretch the tail into a line
        const dx = p.x - x, dy = p.y - y, gap = Math.hypot(dx, dy), maxGap = i ? 2.6 : 40;
        if (gap > maxGap) { p.x = x + (dx / gap) * maxGap; p.y = y + (dy / gap) * maxGap; }
        dots[i][0].style.transform = `translate(${p.x - dots[i][1]}px, ${p.y - dots[i][1]}px)`;
        x = p.x; y = p.y;
      });
      window.requestAnimationFrame(loop);
    })();
  }

  /* ---------- Footer year ---------- */
  const yearElement = document.getElementById("current-year");
  if (yearElement) yearElement.textContent = new Date().getFullYear();

  /* ---------- Feedback for project links that still need real URLs ---------- */
  let toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3600);
  }
  document.querySelectorAll(".placeholder-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const project = link.dataset.project || "this project";
      const kind = link.dataset.kind || "link";
      showToast(`Add the real ${kind.toLowerCase()} URL for ${project} in index.html.`);
    });
  });

  /* ---------- Contact form: validate, then open a prefilled email draft. Nothing is sent automatically. ---------- */
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("form-feedback");
  if (form && feedback) form.addEventListener("submit", (event) => {
    event.preventDefault();
    feedback.textContent = "";
    if (!form.checkValidity()) {
      form.reportValidity();
      feedback.textContent = "Please complete all fields with a valid email address.";
      return;
    }
    const formData = new FormData(form);
    const name = String(formData.get("name")).trim();
    const email = String(formData.get("email")).trim();
    const subject = String(formData.get("subject")).trim();
    const message = String(formData.get("message")).trim();
    const body = `Hello Kinson,\n\n${message}\n\nBest regards,\n${name}\nReply to: ${email}`;
    const mailto = `mailto:kinsonbusis@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    feedback.textContent = "Opening your email app with a prepared draft. Review it and press Send in your email app.";
    window.location.href = mailto;
  });
});
